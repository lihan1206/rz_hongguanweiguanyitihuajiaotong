package com.hongguan.traffic.dto;

public class SimulationStatusResponse {
    private boolean running;
    private int progress;
    private String message;
    private Long configId;

    public SimulationStatusResponse(boolean running, int progress, String message, Long configId) {
        this.running = running;
        this.progress = progress;
        this.message = message;
        this.configId = configId;
    }

    public boolean isRunning() { return running; }
    public int getProgress() { return progress; }
    public String getMessage() { return message; }
    public Long getConfigId() { return configId; }
}
