package com.hongguan.traffic.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.hongguan.traffic.entity.Road;

public interface RoadRepository extends JpaRepository<Road, Long> {
}
