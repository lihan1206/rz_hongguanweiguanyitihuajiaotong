package com.hongguan.traffic.dto;

import jakarta.validation.constraints.NotNull;

public class SimulationRunRequest {
    @NotNull(message = "不能为空")
    private Long configId;

    public Long getConfigId() { return configId; }
    public void setConfigId(Long configId) { this.configId = configId; }
}
