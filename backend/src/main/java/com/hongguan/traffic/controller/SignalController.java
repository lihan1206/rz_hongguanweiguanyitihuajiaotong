package com.hongguan.traffic.controller;

import java.util.List;
import com.hongguan.traffic.dto.SignalRequest;
import com.hongguan.traffic.entity.Signal;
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
@RequestMapping("/api/signals")
public class SignalController {
    private final TrafficService service;

    public SignalController(TrafficService service) {
        this.service = service;
    }

    @GetMapping
    public List<Signal> list() {
        return service.listSignals();
    }

    @PostMapping
    public Signal create(@Valid @RequestBody SignalRequest request) {
        return service.saveSignal(null, request);
    }

    @PutMapping("/{id}")
    public Signal update(@PathVariable Long id, @Valid @RequestBody SignalRequest request) {
        return service.saveSignal(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.deleteSignal(id);
    }
}
