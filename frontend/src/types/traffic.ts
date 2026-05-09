export interface Road {
  id: number;
  name: string;
  startNode: number;
  endNode: number;
  lengthM: number;
  lanes: number;
  speedLimitKph: number;
}

export interface Signal {
  id: number;
  roadId: number;
  positionM: number;
  cycleTimeSec: number;
  greenTimeSec: number;
}

export interface SimulationConfig {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  vehicleGenerationRate: number;
}

export interface SimulationResult {
  id: number;
  simConfigId: number;
  timestamp: string;
  roadId: number;
  avgSpeedKph: number;
  densityVehiclePerKm: number;
}

export interface SimulationStatus {
  running: boolean;
  progress: number;
  message: string;
  configId: number | null;
}

export interface SummaryRow {
  roadId: number;
  avgSpeedKph: number;
  avgDensityVehiclePerKm: number;
  samples: number;
}
