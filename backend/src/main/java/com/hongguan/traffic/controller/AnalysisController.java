package com.hongguan.traffic.controller;

import java.util.List;
import java.util.Map;
import com.hongguan.traffic.service.TrafficService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analysis")
public class AnalysisController {
    private final TrafficService service;

    public AnalysisController(TrafficService service) {
        this.service = service;
    }

    @GetMapping("/results")
    public List<Map<String, Object>> results(@RequestParam Long configId) {
        return (List<Map<String, Object>>) service.getSummary(configId);
    }
}
