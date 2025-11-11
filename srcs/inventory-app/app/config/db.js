const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.INV_DB_NAME || "movies",
  process.env.INV_DB_USER || "movies_user",
  process.env.INV_DB_PASS || "movies_pass",
  {
    host: process.env.INV_DB_HOST || "127.0.0.1",
    port: Number(process.env.INV_DB_PORT || 5432),
    dialect: "postgres",
    logging: false
  }
);

module.exports = sequelize;
