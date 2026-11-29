import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

const Integration = sequelize.define("Integration", {
  name: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.STRING, allowNull: false },
  status: {
    type: DataTypes.ENUM("Pending", "Active", "Failed"),
    allowNull: false,
    defaultValue: "Pending"
  }
});

export default Integration;
