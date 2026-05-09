package com.hongguan.traffic.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "signals")
public class Signal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "road_id", nullable = false)
    private Long roadId;

    @Column(name = "position_m", nullable = false)
    private Double positionM;

    @Column(name = "cycle_time_sec", nullable = false)
    private Integer cycleTimeSec;

    @Column(name = "green_time_sec", nullable = false)
    private Integer greenTimeSec;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getRoadId() { return roadId; }
    public void setRoadId(Long roadId) { this.roadId = roadId; }
    public Double getPositionM() { return positionM; }
    public void setPositionM(Double positionM) { this.positionM = positionM; }
    public Integer getCycleTimeSec() { return cycleTimeSec; }
    public void setCycleTimeSec(Integer cycleTimeSec) { this.cycleTimeSec = cycleTimeSec; }
    public Integer getGreenTimeSec() { return greenTimeSec; }
    public void setGreenTimeSec(Integer greenTimeSec) { this.greenTimeSec = greenTimeSec; }
}
