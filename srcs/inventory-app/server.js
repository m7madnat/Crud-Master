const express = require("express");
const cors = require("cors");
require("dotenv").config();

const sequelize = require("./app/config/db");
require("./app/models/Movie"); 

const moviesRoutes = require("./app/routes/movies"); 

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); 


app.get("/health", (_req, res) => res.json({ ok: true }));
app.use(moviesRoutes); 

const start = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync(); // create tables if not exist
    app.listen(8080, "0.0.0.0", () => console.log("Inventory on 8080"));
  } catch (err) {
    console.error("DB start error:", err);
    process.exit(1);
  }
};

start();
