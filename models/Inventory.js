// models/Inventory.js
import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const Inventory = sequelize.define("inventory", {
  name: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  sku: { 
    type: DataTypes.STRING, 
    allowNull: false, 
    unique: true 
  },
  quantity: { 
    type: DataTypes.INTEGER, 
    allowNull: false, 
    defaultValue: 0 
  },
  price: { 
    type: DataTypes.DECIMAL(10, 2), 
    allowNull: false, 
    defaultValue: 0.00 
  },
  category: { 
    type: DataTypes.STRING, 
    allowNull: true 
  }
});

export { sequelize };
export default Inventory;