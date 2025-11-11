const amqp = require("amqplib");

(async () => {
  const url = "amqp://app:app_pass@127.0.0.1:5672/";
  const queue = "billing_queue";
  const conn = await amqp.connect(url);
  const ch = await conn.createChannel();
  await ch.assertQueue(queue, { durable: true });

  const msg = {
    user_id: "3",
    number_of_items: "5",
    total_amount: "180"
  };

  ch.sendToQueue(queue, Buffer.from(JSON.stringify(msg)), { persistent: true });
  console.log("Published:", msg);
  await ch.close();
  await conn.close();
})();
