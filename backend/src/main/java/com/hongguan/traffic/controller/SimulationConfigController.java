package com.hongguan.traffic.controller;

import java.util.List;
import com.hongguan.traffic.dto.SimulationConfigRequest;
import com.hongguan.traffic.entity.SimulationConfig;
import com.hongguan.traffic.service.TrafficService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/configs")
public class SimulationConfigController {
    private final TrafficService service;

    public SimulationConfigController(TrafficService service) {
        this.service = service;
    }

    @GetMapping
    public List<SimulationConfig> list() {
        return service.listConfigs();
    }

    @PostMapping
    public SimulationConfig create(@Valid @RequestBody SimulationConfigRequest request) {
        return service.saveConfig(null, request);
    }

    @PutMapping("/{id}")
    public SimulationConfig update(@PathVariable Long id, @Valid @RequestBody SimulationConfigRequest request) {
        return service.saveConfig(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.deleteConfig(id);
    }
}
