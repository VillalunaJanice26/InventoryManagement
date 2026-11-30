import "dotenv/config";

import { sequelize } from "./models/db.js";

import "./models/Customer.js";
import "./models/Integration.js";
import "./models/Inventory.js";
import "./models/Invoice.js";
import "./models/userModel.js";

try {
  await sequelize.authenticate();
  console.log("Connected to MySQL database!");

  await sequelize.sync();
  console.log("Tables created or verified successfully!");
} catch (err) {
  console.error("Migration failed:", err);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}