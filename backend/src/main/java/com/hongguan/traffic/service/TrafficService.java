package com.hongguan.traffic.service;

import java.util.List;
import com.hongguan.traffic.dto.RoadRequest;
import com.hongguan.traffic.dto.SignalRequest;
import com.hongguan.traffic.dto.SimulationConfigRequest;
import com.hongguan.traffic.dto.SimulationStatusResponse;
import com.hongguan.traffic.entity.Road;
import com.hongguan.traffic.entity.Signal;
import com.hongguan.traffic.entity.SimulationConfig;
import com.hongguan.traffic.entity.SimulationResult;
import java.util.Map;

public interface TrafficService {
    List<Road> listRoads();
    Road saveRoad(Long id, RoadRequest request);
    void deleteRoad(Long id);

    List<Signal> listSignals();
    Signal saveSignal(Long id, SignalRequest request);
    void deleteSignal(Long id);

    List<SimulationConfig> listConfigs();
    SimulationConfig saveConfig(Long id, SimulationConfigRequest request);
    void deleteConfig(Long id);

    void runSimulation(Long configId);
    void generateSimulation(Long configId);
    SimulationStatusResponse getStatus();
    List<SimulationResult> getResults(Long configId);
    List<Map<String, Object>> getSummary(Long configId);
}
