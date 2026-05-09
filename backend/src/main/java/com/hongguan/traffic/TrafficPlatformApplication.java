package com.hongguan.traffic;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class TrafficPlatformApplication {
    public static void main(String[] args) {
        SpringApplication.run(TrafficPlatformApplication.class, args);
    }
}
