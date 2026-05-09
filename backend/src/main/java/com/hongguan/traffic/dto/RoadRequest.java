package com.hongguan.traffic.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class RoadRequest {
    @NotBlank(message = "不能为空")
    private String name;

    @NotNull(message = "不能为空")
    private Integer startNode;

    @NotNull(message = "不能为空")
    private Integer endNode;

    @NotNull(message = "不能为空")
    @DecimalMin(value = "1.0", inclusive = true, message = "必须大于 0")
    private Double lengthM;

    @NotNull(message = "不能为空")
    @Min(value = 1, message = "必须大于 0")
    private Integer lanes;

    @NotNull(message = "不能为空")
    @Min(value = 1, message = "必须大于 0")
    private Integer speedLimitKph;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Integer getStartNode() { return startNode; }
    public void setStartNode(Integer startNode) { this.startNode = startNode; }
    public Integer getEndNode() { return endNode; }
    public void setEndNode(Integer endNode) { this.endNode = endNode; }
    public Double getLengthM() { return lengthM; }
    public void setLengthM(Double lengthM) { this.lengthM = lengthM; }
    public Integer getLanes() { return lanes; }
    public void setLanes(Integer lanes) { this.lanes = lanes; }
    public Integer getSpeedLimitKph() { return speedLimitKph; }
    public void setSpeedLimitKph(Integer speedLimitKph) { this.speedLimitKph = speedLimitKph; }
}
