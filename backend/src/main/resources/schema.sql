CREATE TABLE IF NOT EXISTS roads (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  start_node INT NOT NULL,
  end_node INT NOT NULL,
  length_m DOUBLE NOT NULL,
  lanes INT NOT NULL,
  speed_limit_kph INT NOT NULL
);

CREATE TABLE IF NOT EXISTS signals (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  road_id BIGINT NOT NULL,
  position_m DOUBLE NOT NULL,
  cycle_time_sec INT NOT NULL,
  green_time_sec INT NOT NULL,
  CONSTRAINT fk_signals_roads FOREIGN KEY (road_id) REFERENCES roads(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS simulation_configs (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  vehicle_generation_rate INT NOT NULL
);

CREATE TABLE IF NOT EXISTS simulation_results (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  sim_config_id BIGINT NOT NULL,
  timestamp DATETIME NOT NULL,
  road_id BIGINT NOT NULL,
  avg_speed_kph DOUBLE NOT NULL,
  density_vehicle_per_km DOUBLE NOT NULL,
  KEY idx_results_config (sim_config_id),
  CONSTRAINT fk_results_configs FOREIGN KEY (sim_config_id) REFERENCES simulation_configs(id) ON DELETE CASCADE
);
