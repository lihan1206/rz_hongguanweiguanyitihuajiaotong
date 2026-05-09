package com.hongguan.traffic.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.hongguan.traffic.entity.SimulationResult;

public interface SimulationResultRepository extends JpaRepository<SimulationResult, Long> {
    List<SimulationResult> findBySimConfigIdOrderByTimestampAscRoadIdAsc(Long simConfigId);
    void deleteBySimConfigId(Long simConfigId);
}
