# 宏观微观一体化交通组织仿真与分析平台

## 技术栈
- 前端：React + TypeScript + Vite + Ant Design + ECharts
- 后端：Spring Boot 3 + Spring Data JPA + Validation
- 数据库：MySQL 8.0

## 启动方式
1. 确保 Docker Desktop 已启动。
2. 在项目根目录执行：
```bash
docker compose up --build
```
3. 打开以下地址：
- 前端页面：`http://localhost:3000`
- 后端接口：`http://localhost:8080`

## 使用说明
- 首次进入需要登录。
- 默认账号：`admin`
- 默认密码：`123456`
- 登录后左侧为导航栏，每次只展示一个业务板块内容。
- 删除操作使用自定义确认弹窗，不使用浏览器原生提示。
- 系统使用真实 MySQL 数据，不使用 Mock 数据。

## 服务接口
- `GET /api/roads`
- `POST /api/roads`
- `PUT /api/roads/{id}`
- `DELETE /api/roads/{id}`
- `GET /api/signals`
- `POST /api/signals`
- `PUT /api/signals/{id}`
- `DELETE /api/signals/{id}`
- `GET /api/configs`
- `POST /api/configs`
- `PUT /api/configs/{id}`
- `DELETE /api/configs/{id}`
- `POST /api/simulation/run`
- `GET /api/simulation/status`
- `GET /api/simulation/results?configId=1`
- `GET /api/analysis/results?configId=1`

## 初始化数据
- 道路：滨河大道、城市主干路、环湖快速路
- 信号灯：基础 3 组
- 仿真配置：工作日早高峰、平峰时段
