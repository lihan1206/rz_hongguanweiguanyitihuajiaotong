package com.hongguan.traffic.dto;

import java.time.LocalDateTime;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class SimulationConfigRequest {
    @NotBlank(message = "不能为空")
    private String name;

    @NotNull(message = "不能为空")
    private LocalDateTime startTime;

    @NotNull(message = "不能为空")
    private LocalDateTime endTime;

    @NotNull(message = "不能为空")
    @Min(value = 1, message = "必须大于 0")
    private Integer vehicleGenerationRate;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }
    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
    public Integer getVehicleGenerationRate() { return vehicleGenerationRate; }
    public void setVehicleGenerationRate(Integer vehicleGenerationRate) { this.vehicleGenerationRate = vehicleGenerationRate; }
}
