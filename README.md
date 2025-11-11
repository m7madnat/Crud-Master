# 🎬 Microservices Movie Platform

## 🧠 Overview
This project implements a **microservices-based movie platform** built with **Node.js**, **PostgreSQL**, and **RabbitMQ**, orchestrated using **Vagrant** and **VirtualBox**.  
It demonstrates communication between independent services via **HTTP** and **message queues**.

---

## 🧩 Services Architecture

| Service | Description | IP Address | Port |
|----------|--------------|-------------|------|
| 🗃️ Inventory | CRUD API for managing movies | 10.0.0.67 | 8080 |
| 💳 Billing | Receives orders from a queue and stores them | 10.0.0.68 | 8080 |
| 🚪 Gateway | Entry point proxy between client, inventory, and billing | 10.0.0.69 | 8080 |
| 🐇 RabbitMQ | Message broker for Billing queue | 10.0.0.68 | 5672 / 15672 (UI) |

---

## ⚙️ Tech Stack

| Layer | Tool |
|-------|------|
| Backend | Node.js + Express |
| ORM | Sequelize |
| Database | PostgreSQL |
| Messaging | RabbitMQ |
| Process Manager | PM2 |
| Virtualization | Vagrant + VirtualBox |
| Documentation | OpenAPI (Swagger) |

---

## 🗂️ Project Structure
```
.
├── Vagrantfile
├── .env
├── srcs
│   ├── api-gateway/
│   │   ├── server.js
│   │   └── package.json
│   ├── inventory-app/
│   │   ├── app/
│   │   │   ├── config/db.js
│   │   │   ├── models/Movie.js
│   │   │   ├── controllers/movies.controller.js
│   │   │   └── routes/movies.routes.js
│   │   ├── server.js
│   │   └── package.json
│   └── billing-app/
│       ├── app/
│       │   ├── config/db.js
│       │   ├── models/Order.js
│       │   ├── consumer.js
│       ├── server.js
│       └── package.json
└── scripts/
    ├── setup_inventory.sh
    ├── setup_billing.sh
    └── setup_gateway.sh
```

---

## 🚀 How to Run

### 1️⃣ Start the virtual machines
```bash
vagrant up
```

### 2️⃣ SSH into each VM
```bash
vagrant ssh inventory
vagrant ssh billing
vagrant ssh gateway
```

### 3️⃣ Run all servers using PM2
From each VM:
```bash
pm2 start server.js --name inventory   # On inventory VM
pm2 start server.js --name billing     # On billing VM
pm2 start server.js --name gateway     # On gateway VM
pm2 save
```

Check status:
```bash
pm2 list
```

---

## 🧪 Testing

### ✅ Health checks
```bash
curl http://10.0.0.67:8080/health   # Inventory
curl http://10.0.0.69:8080/health   # Gateway
```

---

### 🎥 Inventory CRUD Tests

#### ➕ Create Movie
```bash
curl -X POST http://10.0.0.67:8080/api/movies -d 'title=Gladiator&description=epic'
```

#### 📋 Get All Movies
```bash
curl http://10.0.0.67:8080/api/movies
```

#### 🔍 Get Movie by ID
```bash
curl http://10.0.0.67:8080/api/movies/3
```

#### ✏️ Update Movie
```bash
curl -X PUT http://10.0.0.67:8080/api/movies/3 -d 'description=Updated description'
```

#### ❌ Delete Movie by ID
```bash
curl -X DELETE http://10.0.0.67:8080/api/movies/3
```

#### 💣 Delete All Movies
```bash
curl -X DELETE http://10.0.0.67:8080/api/movies
```

---

### 💳 Billing Tests

#### 📨 Send Billing Message (via Gateway)
```bash
curl -X POST http://10.0.0.69:8080/api/billing -d 'user_id=3&number_of_items=5&total_amount=180'
```

#### 🧾 Check Stored Orders
Inside billing VM:
```bash
PGPASSWORD=billing_pass psql -h 127.0.0.1 -U billing_user -d orders -c "SELECT * FROM orders;"
```

---

### 🔄 Test Queue Behavior
1. Stop Billing API:
   ```bash
   pm2 stop billing
   ```
2. Send several messages via Gateway:
   ```bash
   curl -X POST http://10.0.0.69:8080/api/billing -d 'user_id=1&number_of_items=2&total_amount=100'
   ```
3. Start Billing again:
   ```bash
   pm2 start billing
   ```
4. Observe that all queued messages get processed and stored.

---

## 🐇 RabbitMQ Management UI
You can monitor the queue and messages here:

```
http://localhost:15672
```
Login credentials:
```
User: app
Password: app_pass
```

---

## 💡 Troubleshooting

| Issue | Cause | Fix |
|-------|--------|-----|
| `AMQP not ready` | Gateway started before RabbitMQ | Wait or restart Gateway |
| `.env not loaded` | File not in same path as Vagrantfile | Copy `.env` to project root |
| Inventory or Billing crashes | Database not ready | Restart VM or use `pm2 restart <service>` |
| rsync changes not applied | Auto-sync disabled | Run `vagrant rsync` manually |

---

## 🧠 Summary

| Component | Purpose |
|------------|----------|
| **Inventory** | Stores movie information with full CRUD |
| **Billing** | Processes orders via RabbitMQ and stores them in DB |
| **Gateway** | Routes HTTP traffic and bridges between HTTP + AMQP |
| **RabbitMQ** | Message broker for asynchronous billing |
| **PostgreSQL** | Persistent data storage |
| **PM2** | Keeps all services alive and restarts them automatically |

---

## ✍️ Author
**Mohamed Natsheh**
