import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";
import Customer from "./Customer.js";
import Inventory from "./Inventory.js";

const Invoice = sequelize.define("Invoice", {
  invoiceNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
  customerId: { type: DataTypes.INTEGER, allowNull: false },
  inventoryId: { type: DataTypes.INTEGER, allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false },
  unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  totalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  dueDate: { type: DataTypes.DATEONLY, allowNull: false },
  status: {
    type: DataTypes.ENUM("Unpaid", "Paid"),
    allowNull: false,
    defaultValue: "Unpaid"
  }
});

Invoice.belongsTo(Customer, { foreignKey: "customerId", onDelete: "RESTRICT" });
Invoice.belongsTo(Inventory, { foreignKey: "inventoryId", onDelete: "RESTRICT" });

export default Invoice;
