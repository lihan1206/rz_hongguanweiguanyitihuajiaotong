package com.hongguan.traffic.config;

import com.hongguan.traffic.repository.SimulationConfigRepository;
import com.hongguan.traffic.repository.SimulationResultRepository;
import com.hongguan.traffic.service.TrafficService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class InitialDataWarmup {
    private static final Logger log = LoggerFactory.getLogger(InitialDataWarmup.class);

    private final SimulationResultRepository resultRepository;
    private final SimulationConfigRepository configRepository;
    private final TrafficService trafficService;

    public InitialDataWarmup(SimulationResultRepository resultRepository,
            SimulationConfigRepository configRepository,
            TrafficService trafficService) {
        this.resultRepository = resultRepository;
        this.configRepository = configRepository;
        this.trafficService = trafficService;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void warmup() {
        if (resultRepository.count() > 0) {
            return;
        }
        configRepository.findAll().stream()
                .findFirst()
                .ifPresent(config -> {
                    log.info("检测到分析结果为空，自动生成首个仿真方案的数据，方案ID={}", config.getId());
                    trafficService.generateSimulation(config.getId());
                });
    }
}
