package com.hongguan.traffic.entity;

import java.time.LocalDateTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "simulation_results")
public class SimulationResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "sim_config_id", nullable = false)
    private Long simConfigId;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Column(name = "road_id", nullable = false)
    private Long roadId;

    @Column(name = "avg_speed_kph", nullable = false)
    private Double avgSpeedKph;

    @Column(name = "density_vehicle_per_km", nullable = false)
    private Double densityVehiclePerKm;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getSimConfigId() { return simConfigId; }
    public void setSimConfigId(Long simConfigId) { this.simConfigId = simConfigId; }
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    public Long getRoadId() { return roadId; }
    public void setRoadId(Long roadId) { this.roadId = roadId; }
    public Double getAvgSpeedKph() { return avgSpeedKph; }
    public void setAvgSpeedKph(Double avgSpeedKph) { this.avgSpeedKph = avgSpeedKph; }
    public Double getDensityVehiclePerKm() { return densityVehiclePerKm; }
    public void setDensityVehiclePerKm(Double densityVehiclePerKm) { this.densityVehiclePerKm = densityVehiclePerKm; }
}
