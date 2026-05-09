package com.hongguan.traffic.controller;

import java.util.List;
import com.hongguan.traffic.dto.SimulationRunRequest;
import com.hongguan.traffic.dto.SimulationStatusResponse;
import com.hongguan.traffic.entity.SimulationResult;
import com.hongguan.traffic.service.TrafficService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/simulation")
public class SimulationController {
    private final TrafficService service;

    public SimulationController(TrafficService service) {
        this.service = service;
    }

    @PostMapping("/run")
    public SimulationStatusResponse run(@Valid @RequestBody SimulationRunRequest request) {
        service.runSimulation(request.getConfigId());
        return service.getStatus();
    }

    @GetMapping("/status")
    public SimulationStatusResponse status() {
        return service.getStatus();
    }

    @GetMapping("/results")
    public List<SimulationResult> results(@RequestParam Long configId) {
        return service.getResults(configId);
    }
}
