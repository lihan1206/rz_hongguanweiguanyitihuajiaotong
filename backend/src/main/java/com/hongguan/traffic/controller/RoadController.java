package com.hongguan.traffic.controller;

import java.util.List;
import com.hongguan.traffic.dto.RoadRequest;
import com.hongguan.traffic.entity.Road;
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
@RequestMapping("/api/roads")
public class RoadController {
    private final TrafficService service;

    public RoadController(TrafficService service) {
        this.service = service;
    }

    @GetMapping
    public List<Road> list() {
        return service.listRoads();
    }

    @PostMapping
    public Road create(@Valid @RequestBody RoadRequest request) {
        return service.saveRoad(null, request);
    }

    @PutMapping("/{id}")
    public Road update(@PathVariable Long id, @Valid @RequestBody RoadRequest request) {
        return service.saveRoad(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.deleteRoad(id);
    }
}
