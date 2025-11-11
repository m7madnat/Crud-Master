const express = require("express");
require("dotenv").config();
const { createProxyMiddleware } = require("http-proxy-middleware");
const amqp = require("amqplib");

const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const path = require("path");



const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let swaggerDoc;
try { swaggerDoc = YAML.load(path.join(__dirname, "openapi.yaml")); }
catch(e){ console.error("Swagger load failed:", e.message); swaggerDoc = {openapi:"3.0.3",info:{title:"Gateway",version:"1.0.0"}}; }
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDoc, { explorer: true }));
const target = process.env.INVENTORY_BASE_URL || "http://10.0.0.67:8080";

app.use(
  "/api/movies",
  createProxyMiddleware({
    target,
    changeOrigin: true,
    onProxyReq: (proxyReq, req) => {
      if (!req.body || !Object.keys(req.body).length) return;

      const ct = (proxyReq.getHeader("Content-Type") || "").toLowerCase();
      let bodyData;

      if (ct.includes("application/json")) {
        bodyData = JSON.stringify(req.body);
        proxyReq.setHeader("Content-Type", "application/json");
      } else if (ct.includes("application/x-www-form-urlencoded")) {
        const qs = new URLSearchParams(req.body);
        bodyData = qs.toString();
        proxyReq.setHeader("Content-Type", "application/x-www-form-urlencoded");
      } else {
        bodyData = JSON.stringify(req.body);
        proxyReq.setHeader("Content-Type", "application/json");
      }

      proxyReq.setHeader("Content-Length", Buffer.byteLength(bodyData));
      proxyReq.write(bodyData);
      proxyReq.end();
    },
  })
);


const AMQP_URL = process.env.RABBITMQ_URL || "amqp://127.0.0.1:5672/";
const QUEUE = process.env.BILLING_QUEUE || "billing_queue";

let amqpConn = null, amqpChannel = null, connecting = false;
async function connectAmqp() {
  if (connecting || amqpChannel) return;
  connecting = true;
  try {
    amqpConn = await amqp.connect(AMQP_URL);
    amqpConn.on("close", () => { amqpConn = null; amqpChannel = null; setTimeout(connectAmqp, 2000); });
    const ch = await amqpConn.createChannel();
    await ch.assertQueue(QUEUE, { durable: true });
    ch.on("close", () => { amqpChannel = null; });
    amqpChannel = ch;
    console.log("AMQP ready:", QUEUE);
  } catch (e) {
    console.error("AMQP connect failed:", e.message);
    amqpConn = null; amqpChannel = null;
    setTimeout(connectAmqp, 2000);
  } finally { connecting = false; }
}
connectAmqp();

app.post("/api/billing", (req, res) => {
  if (!amqpChannel) { connectAmqp(); return res.status(503).json({ error: "AMQP not ready" }); }
  if (!req.body || !Object.keys(req.body).length) return res.status(400).json({ error: "empty body" });
  amqpChannel.sendToQueue(QUEUE, Buffer.from(JSON.stringify(req.body)), { persistent: true });
  res.json({ message: "Message posted", queued: true });
});

app.get("/health", (_req, res) => res.json({ ok: true }));

const HOST = process.env.GATEWAY_HOST || "0.0.0.0";
const PORT = Number(process.env.GATEWAY_PORT || 8080);
app.listen(PORT, HOST, () => {
  console.log(`Gateway on http://${HOST}:${PORT}`);
  console.log("Proxy ->", target);
});
