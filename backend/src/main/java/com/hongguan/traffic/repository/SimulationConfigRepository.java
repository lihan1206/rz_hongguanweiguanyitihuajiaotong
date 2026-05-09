package com.hongguan.traffic.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.hongguan.traffic.entity.SimulationConfig;

public interface SimulationConfigRepository extends JpaRepository<SimulationConfig, Long> {
}
