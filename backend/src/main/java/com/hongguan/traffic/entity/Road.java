package com.hongguan.traffic.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "roads")
public class Road {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(name = "start_node", nullable = false)
    private Integer startNode;

    @Column(name = "end_node", nullable = false)
    private Integer endNode;

    @Column(name = "length_m", nullable = false)
    private Double lengthM;

    @Column(nullable = false)
    private Integer lanes;

    @Column(name = "speed_limit_kph", nullable = false)
    private Integer speedLimitKph;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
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
