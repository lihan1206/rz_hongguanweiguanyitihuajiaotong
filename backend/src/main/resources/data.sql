DELETE FROM simulation_results;
DELETE FROM signals;
DELETE FROM roads;
DELETE FROM simulation_configs;

INSERT INTO roads (id, name, start_node, end_node, length_m, lanes, speed_limit_kph) VALUES
(1, '滨河大道', 1, 2, 1800, 3, 60),
(2, '城市主干路', 2, 3, 2400, 4, 50),
(3, '环湖快速路', 3, 4, 3200, 2, 70);

INSERT INTO signals (id, road_id, position_m, cycle_time_sec, green_time_sec) VALUES
(1, 1, 300, 90, 40),
(2, 2, 700, 120, 55),
(3, 3, 1200, 100, 45);

INSERT INTO simulation_configs (id, name, start_time, end_time, vehicle_generation_rate) VALUES
(1, '工作日早高峰', '2026-05-09 07:00:00', '2026-05-09 09:00:00', 520),
(2, '平峰时段', '2026-05-09 11:00:00', '2026-05-09 13:00:00', 260);
