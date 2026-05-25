# Food Delivery App — Fixed & Complete

## Services

| Service              | Port | Description                        |
|----------------------|------|------------------------------------|
| Eureka Server        | 8761 | Service registry dashboard         |
| API Gateway          | 8000 | Routes all requests + JWT filter   |
| Auth Service         | 8083 | Register / Login → returns JWT     |
| Order Service        | 8081 | CRUD orders + Kafka producer       |
| Notification Service | 8082 | Kafka consumer + email sender      |
| Angular Frontend     | 4200 | Order form + Admin dashboard       |

---

## Run with Docker (Recommended)

```bash
cd food_delivery_backend
docker-compose up --build
```

Then open: http://localhost:4200 (frontend) or http://localhost:8761 (Eureka)

---

## Run Locally (Without Docker)

### 1. Start MySQL
Create two databases:
- `food_auth_db`
- `food_order_db`

### 2. Start Kafka (KRaft mode)
```bash
docker run -d -p 9092:9092 \
  -e KAFKA_NODE_ID=1 \
  -e KAFKA_PROCESS_ROLES=broker,controller \
  -e KAFKA_LISTENERS=PLAINTEXT://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093 \
  -e KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://localhost:9092 \
  -e KAFKA_CONTROLLER_QUORUM_VOTERS=1@localhost:9093 \
  -e KAFKA_LISTENER_SECURITY_PROTOCOL_MAP=PLAINTEXT:PLAINTEXT,CONTROLLER:PLAINTEXT \
  -e KAFKA_CONTROLLER_LISTENER_NAMES=CONTROLLER \
  -e KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1 \
  apache/kafka:3.7.0
```

### 3. Start services in order:
```
1. eureka          → mvn spring-boot:run  (port 8761)
2. foodDelivery-Auth → mvn spring-boot:run  (port 8083)
3. foodDelivery-O  → mvn spring-boot:run  (port 8081)
4. foodDelivery-NO → mvn spring-boot:run  (port 8082)
5. foodDelivery    → mvn spring-boot:run  (port 8000, Gateway)
```

### 4. Start Angular Frontend:
```bash
cd food_delivery_frontend
npm install
ng serve
```
Open http://localhost:4200

---

## API Endpoints

### Auth (no JWT needed)
- `POST /api/auth/register`  → `{ "email": "...", "password": "..." }`
- `POST /api/auth/login`     → returns `{ "token": "...", "email": "..." }`

### Orders (JWT required: `Authorization: Bearer <token>`)
- `GET    /api/orders`       → list all orders
- `POST   /api/orders`       → place new order
- `GET    /api/orders/{id}`  → get order by id
- `PUT    /api/orders/{id}`  → update order
- `POST   /api/orders/{id}/cancel` → cancel order
- `DELETE /api/orders/{id}`  → delete order

### Notifications
- `GET /api/notifications/events`      → all received events
- `GET /api/notifications/status`      → service health

---

## JWT Secret
All services share the same secret key:
`404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970`

Set in `JwtService.java` (auth) and `JwtAuthFilter.java` (gateway).

---

## Email (Notification Service)
Update `MAIL_USER` and `MAIL_PASS` in docker-compose.yml or application.yml.
Use a Gmail App Password (not your account password).
