import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

const Customer = sequelize.define("Customer", {
  name: { type: DataTypes.STRING, allowNull: false },
  contactPerson: { type: DataTypes.STRING, allowNull: true },
  email: { type: DataTypes.STRING, allowNull: true },
  phone: { type: DataTypes.STRING, allowNull: true }
});

export default Customer;
