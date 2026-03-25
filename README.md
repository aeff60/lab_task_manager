# Task Manager - Docker Compose Demo

โปรเจกต์ Task Manager แบบง่าย ๆ สำหรับสาธิตการใช้งาน **Docker Compose**

## Tech Stack

| Service  | Technology    | Port |
| -------- | ------------- | ---- |
| Frontend | React         | 3000 |
| Backend  | Express (Node)| 3001 |
| Database | MySQL 8.0     | 3306 |

## โครงสร้างโปรเจกต์

```
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── index.js
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── index.js
│       ├── App.js
│       └── App.css
└── db/
    └── init.sql
```

## วิธีใช้งาน

### เริ่มต้นทุก Service ด้วยคำสั่งเดียว

```bash
docker compose up -d --build
```

### เปิดใช้งาน

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001/api/tasks
- **Health Check:** http://localhost:3001/api/health

### หยุดทุก Service

```bash
docker compose down
```

### หยุดและลบข้อมูลทั้งหมด (รวม Volume)

```bash
docker compose down -v
```

## API Endpoints

| Method | Endpoint          | Description        |
| ------ | ----------------- | ------------------ |
| GET    | /api/tasks        | ดึง Task ทั้งหมด     |
| POST   | /api/tasks        | สร้าง Task ใหม่      |
| PATCH  | /api/tasks/:id    | Toggle สถานะ Task  |
| DELETE | /api/tasks/:id    | ลบ Task            |
| GET    | /api/health       | Health check       |
