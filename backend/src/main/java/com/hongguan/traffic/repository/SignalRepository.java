package com.hongguan.traffic.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.hongguan.traffic.entity.Signal;

public interface SignalRepository extends JpaRepository<Signal, Long> {
    List<Signal> findByRoadId(Long roadId);
}
