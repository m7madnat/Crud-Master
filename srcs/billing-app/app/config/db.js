const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.BILL_DB_NAME || "orders",
  process.env.BILL_DB_USER || "billing_user",
  process.env.BILL_DB_PASS || "billing_pass",
  {
    host: process.env.BILL_DB_HOST || "127.0.0.1",
    port: Number(process.env.BILL_DB_PORT || 5432),
    dialect: "postgres",
    logging: false
  }
);

module.exports = sequelize;
