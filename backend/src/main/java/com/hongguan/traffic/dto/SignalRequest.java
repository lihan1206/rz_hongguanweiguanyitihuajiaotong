package com.hongguan.traffic.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public class SignalRequest {
    @NotNull(message = "不能为空")
    private Long roadId;

    @NotNull(message = "不能为空")
    @DecimalMin(value = "1.0", inclusive = true, message = "必须大于 0")
    private Double positionM;

    @NotNull(message = "不能为空")
    @Min(value = 1, message = "必须大于 0")
    private Integer cycleTimeSec;

    @NotNull(message = "不能为空")
    @Min(value = 1, message = "必须大于 0")
    private Integer greenTimeSec;

    public Long getRoadId() { return roadId; }
    public void setRoadId(Long roadId) { this.roadId = roadId; }
    public Double getPositionM() { return positionM; }
    public void setPositionM(Double positionM) { this.positionM = positionM; }
    public Integer getCycleTimeSec() { return cycleTimeSec; }
    public void setCycleTimeSec(Integer cycleTimeSec) { this.cycleTimeSec = cycleTimeSec; }
    public Integer getGreenTimeSec() { return greenTimeSec; }
    public void setGreenTimeSec(Integer greenTimeSec) { this.greenTimeSec = greenTimeSec; }
}
