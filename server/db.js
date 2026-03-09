const mongoose = require("mongoose");

const url = "mongodb://127.0.0.1:27017/onlinebank";

mongoose.connect(url);

const db = mongoose.connection;

db.on("error", () => {
  console.log("Database connection error");
});

db.once("open", () => {
  console.log("MongoDB Connected Successfully");
});

module.exports = db;