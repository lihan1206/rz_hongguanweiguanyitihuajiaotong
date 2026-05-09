package com.hongguan.traffic.service.impl;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executor;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import com.hongguan.traffic.dto.RoadRequest;
import com.hongguan.traffic.dto.SignalRequest;
import com.hongguan.traffic.dto.SimulationConfigRequest;
import com.hongguan.traffic.dto.SimulationStatusResponse;
import com.hongguan.traffic.entity.Road;
import com.hongguan.traffic.entity.Signal;
import com.hongguan.traffic.entity.SimulationConfig;
import com.hongguan.traffic.entity.SimulationResult;
import com.hongguan.traffic.repository.RoadRepository;
import com.hongguan.traffic.repository.SignalRepository;
import com.hongguan.traffic.repository.SimulationConfigRepository;
import com.hongguan.traffic.repository.SimulationResultRepository;
import com.hongguan.traffic.service.TrafficService;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

@Service
public class TrafficServiceImpl implements TrafficService {
    private final RoadRepository roadRepository;
    private final SignalRepository signalRepository;
    private final SimulationConfigRepository configRepository;
    private final SimulationResultRepository resultRepository;
    private final Executor taskExecutor;

    private final AtomicBoolean running = new AtomicBoolean(false);
    private final AtomicInteger progress = new AtomicInteger(0);
    private volatile Long currentConfigId;
    private volatile String statusMessage = "等待启动仿真";

    public TrafficServiceImpl(RoadRepository roadRepository, SignalRepository signalRepository,
            SimulationConfigRepository configRepository, SimulationResultRepository resultRepository,
            Executor taskExecutor) {
        this.roadRepository = roadRepository;
        this.signalRepository = signalRepository;
        this.configRepository = configRepository;
        this.resultRepository = resultRepository;
        this.taskExecutor = taskExecutor;
    }

    @Override
    public List<Road> listRoads() {
        return roadRepository.findAll();
    }

    @Override
    @Transactional
    public Road saveRoad(Long id, RoadRequest request) {
        Road road = id == null ? new Road() : roadRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("道路不存在"));
        road.setName(request.getName());
        road.setStartNode(request.getStartNode());
        road.setEndNode(request.getEndNode());
        road.setLengthM(request.getLengthM());
        road.setLanes(request.getLanes());
        road.setSpeedLimitKph(request.getSpeedLimitKph());
        return roadRepository.save(road);
    }

    @Override
    @Transactional
    public void deleteRoad(Long id) {
        if (!roadRepository.existsById(id)) {
            throw new IllegalArgumentException("道路不存在");
        }
        signalRepository.findByRoadId(id).forEach(signalRepository::delete);
        roadRepository.deleteById(id);
    }

    @Override
    public List<Signal> listSignals() {
        return signalRepository.findAll();
    }

    @Override
    @Transactional
    public Signal saveSignal(Long id, SignalRequest request) {
        if (!roadRepository.existsById(request.getRoadId())) {
            throw new IllegalArgumentException("关联道路不存在");
        }
        Signal signal = id == null ? new Signal() : signalRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("信号灯不存在"));
        signal.setRoadId(request.getRoadId());
        signal.setPositionM(request.getPositionM());
        signal.setCycleTimeSec(request.getCycleTimeSec());
        signal.setGreenTimeSec(request.getGreenTimeSec());
        return signalRepository.save(signal);
    }

    @Override
    @Transactional
    public void deleteSignal(Long id) {
        if (!signalRepository.existsById(id)) {
            throw new IllegalArgumentException("信号灯不存在");
        }
        signalRepository.deleteById(id);
    }

    @Override
    public List<SimulationConfig> listConfigs() {
        return configRepository.findAll();
    }

    @Override
    @Transactional
    public SimulationConfig saveConfig(Long id, SimulationConfigRequest request) {
        SimulationConfig config = id == null ? new SimulationConfig() : configRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("仿真配置不存在"));
        if (!request.getEndTime().isAfter(request.getStartTime())) {
            throw new IllegalArgumentException("结束时间必须晚于开始时间");
        }
        config.setName(request.getName());
        config.setStartTime(request.getStartTime());
        config.setEndTime(request.getEndTime());
        config.setVehicleGenerationRate(request.getVehicleGenerationRate());
        return configRepository.save(config);
    }

    @Override
    @Transactional
    public void deleteConfig(Long id) {
        if (!configRepository.existsById(id)) {
            throw new IllegalArgumentException("仿真配置不存在");
        }
        resultRepository.deleteBySimConfigId(id);
        configRepository.deleteById(id);
    }

    @Override
    public void runSimulation(Long configId) {
        if (!running.compareAndSet(false, true)) {
            throw new IllegalArgumentException("当前已有仿真正在运行");
        }
        SimulationConfig config = configRepository.findById(configId)
                .orElseThrow(() -> {
                    running.set(false);
                    return new IllegalArgumentException("仿真配置不存在");
                });
        currentConfigId = configId;
        progress.set(0);
        statusMessage = "仿真正在初始化";
        taskExecutor.execute(() -> simulate(config));
    }

    @Override
    @Transactional
    public void generateSimulation(Long configId) {
        SimulationConfig config = configRepository.findById(configId)
                .orElseThrow(() -> new IllegalArgumentException("仿真配置不存在"));
        simulate(config);
    }

    private void simulate(SimulationConfig config) {
        try {
            List<Road> roads = roadRepository.findAll();
            if (roads.isEmpty()) {
                throw new IllegalArgumentException("请先维护道路数据");
            }
            Map<Long, List<Signal>> signalsByRoad = new HashMap<>();
            signalRepository.findAll().forEach(signal -> signalsByRoad
                    .computeIfAbsent(signal.getRoadId(), key -> new ArrayList<>())
                    .add(signal));
            List<SimulationResult> results = new ArrayList<>();
            long totalSteps = Math.max(1, Duration.between(config.getStartTime(), config.getEndTime()).toMinutes() / 5 + 1);
            LocalDateTime current = config.getStartTime();
            long step = 0;
            resultRepository.deleteBySimConfigId(config.getId());
            while (!current.isAfter(config.getEndTime())) {
                for (int index = 0; index < roads.size(); index++) {
                    Road road = roads.get(index);
                    List<Signal> roadSignals = signalsByRoad.getOrDefault(road.getId(), List.of());
                    double signalPenalty = roadSignals.stream()
                            .mapToDouble(signal -> {
                                double ratio = Math.min(0.95, Math.max(0.1, signal.getGreenTimeSec() * 1.0 / signal.getCycleTimeSec()));
                                return 1.0 - ratio * 0.2;
                            })
                            .max()
                            .orElse(1.0);
                    double demand = config.getVehicleGenerationRate() * (1.0 + index * 0.12);
                    double capacity = road.getLanes() * 900.0;
                    double ratio = Math.min(2.0, demand / Math.max(1.0, capacity));
                    double avgSpeed = Math.max(12.0, road.getSpeedLimitKph() / (1.0 + 0.55 * Math.pow(ratio, 4))) * signalPenalty;
                    double density = Math.min(220.0, (demand / Math.max(1.0, avgSpeed)) * (road.getLengthM() / 1000.0));
                    SimulationResult result = new SimulationResult();
                    result.setSimConfigId(config.getId());
                    result.setTimestamp(current);
                    result.setRoadId(road.getId());
                    result.setAvgSpeedKph(Math.round(avgSpeed * 10.0) / 10.0);
                    result.setDensityVehiclePerKm(Math.round(density * 10.0) / 10.0);
                    results.add(result);
                }
                step++;
                progress.set((int) Math.min(100, Math.round(step * 100.0 / totalSteps)));
                statusMessage = "仿真推进到 " + current;
                current = current.plusMinutes(5);
            }
            resultRepository.saveAll(results);
            progress.set(100);
            statusMessage = "仿真已完成";
        } catch (Exception ex) {
            statusMessage = "仿真失败：" + ex.getMessage();
            throw ex;
        } finally {
            running.set(false);
        }
    }

    @Override
    public SimulationStatusResponse getStatus() {
        return new SimulationStatusResponse(running.get(), progress.get(), statusMessage, currentConfigId);
    }

    @Override
    public List<SimulationResult> getResults(Long configId) {
        return resultRepository.findBySimConfigIdOrderByTimestampAscRoadIdAsc(configId);
    }

    @Override
    public List<Map<String, Object>> getSummary(Long configId) {
        List<SimulationResult> results = getResults(configId);
        return results.stream()
                .collect(java.util.stream.Collectors.groupingBy(SimulationResult::getRoadId))
                .entrySet().stream()
                .map(entry -> {
                    List<SimulationResult> items = entry.getValue();
                    double avgSpeed = items.stream().mapToDouble(SimulationResult::getAvgSpeedKph).average().orElse(0);
                    double avgDensity = items.stream().mapToDouble(SimulationResult::getDensityVehiclePerKm).average().orElse(0);
                    Map<String, Object> row = new HashMap<>();
                    row.put("roadId", entry.getKey());
                    row.put("avgSpeedKph", Math.round(avgSpeed * 10.0) / 10.0);
                    row.put("avgDensityVehiclePerKm", Math.round(avgDensity * 10.0) / 10.0);
                    row.put("samples", items.size());
                    return row;
                })
                .sorted(Comparator.comparingLong(row -> ((Number) row.get("roadId")).longValue()))
                .toList();
    }
}
