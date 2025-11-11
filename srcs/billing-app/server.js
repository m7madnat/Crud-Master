const amqp = require("amqplib");
require("dotenv").config();
const sequelize = require("./app/config/db");
const Order = require("./app/models/Order");

const QUEUE = process.env.BILLING_QUEUE || "billing_queue";
const AMQP_URL = process.env.RABBITMQ_URL || "amqp://127.0.0.1:5672";

async function start() {
  // 1) DB ready
  await sequelize.authenticate(); // check connection 
  await sequelize.sync(); // create orders table if not exists
  console.log("DB ready");

  // 2) RabbitMQ ready
  const conn = await amqp.connect(AMQP_URL); // connect to RabbitMQ server
  const ch = await conn.createChannel(); // create channel between server and client
  await ch.assertQueue(QUEUE, { durable: true }); // create queue if not exists
  ch.prefetch(1); 
  console.log("RabbitMQ ready, waiting messages on", QUEUE);

  ch.consume(
    QUEUE,
    async (msg) => {
      if (!msg) return;
      try {
        const text = msg.content.toString();
        const data = JSON.parse(text);

        
        const payload = {
          user_id: Number(data.user_id),
          number_of_items: Number(data.number_of_items),
          total_amount: Number(data.total_amount)
        };

        if (
          !payload.user_id ||
          !payload.number_of_items ||
          !payload.total_amount
        ) {
          throw new Error("Invalid payload");
        }

        await Order.create(payload);
        console.log("Saved order:", payload);
        ch.ack(msg);
      } catch (e) {
        console.error("Consume error:", e.message);
        ch.ack(msg);
      }
    },
    { noAck: false }
  );
}

start().catch((e) => {
  console.error("Start error:", e);
  process.exit(1);
});
