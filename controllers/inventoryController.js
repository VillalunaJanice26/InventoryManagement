/*
    MIT License
    
    Copyright (c) 2025 Christian I. Cabrera || XianFire Framework
    Mindoro State University - Philippines

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.
    */
import { randomUUID } from "node:crypto";
import Customer from "../models/Customer.js";
import Integration from "../models/Integration.js";
import Invoice from "../models/Invoice.js";
import { Inventory } from "../models/Inventory.js";
import { sequelize } from "../models/db.js";

export const dashboardPage = async (req, res) => {
  try {
    const records = await Inventory.findAll({ order: [["createdAt", "DESC"]] });
    const items = records.map((record) => {
      const item = record.get({ plain: true });
      item.status = item.quantity === 0 ? "Out of Stock" : item.quantity <= 20 ? "Low Stock" : "In Stock";
      item.statusClass = item.quantity === 0 ? "overdue" : item.quantity <= 20 ? "unpaid" : "paid";
      return item;
    });
    res.render("dashboard.xian", { title: "InventoryX - School Supplies Dashboard", items });
  } catch (error) {
    console.error("Error loading dashboard:", error);
    res.status(500).send("Unable to load inventory. Check the database connection and try again.");
  }
};

export const addInventoryItem = async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const sku = typeof req.body.sku === "string" ? req.body.sku.trim() : "";
  const category = typeof req.body.category === "string" ? req.body.category.trim() : "";
  const rawQuantity = typeof req.body.quantity === "string" ? req.body.quantity.trim() : "";
  const rawPrice = typeof req.body.price === "string" ? req.body.price.trim() : "";
  const quantity = rawQuantity === "" ? NaN : Number(rawQuantity);
  const price = rawPrice === "" ? NaN : Number(rawPrice);

  if (!name || !sku || !Number.isInteger(quantity) || quantity < 0 || quantity > 2147483647 ||
      !Number.isFinite(price) || price < 0 || price > 99999999.99) {
    req.flash("error_msg", "Enter a product name, SKU, non-negative whole-number stock, and valid non-negative price.");
    return res.redirect("/dashboard");
  }

  try {
    await Inventory.create({ name, sku, category: category || null, quantity, price });
    req.flash("success_msg", "Product added to inventory.");
    return res.redirect("/dashboard");
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      req.flash("error_msg", "That SKU already exists. Use a unique SKU.");
      return res.redirect("/dashboard");
    }

    console.error("Error adding inventory item:", error);
    req.flash("error_msg", "Unable to save the product. Check the database connection and try again.");
    return res.redirect("/dashboard");
  }
};

export const ordersPage = (req, res) => {
  res.render("orders.xian", { title: "InventoryX - Supply Orders" });
};

export const customersPage = async (req, res) => {
  try {
    const customers = await Customer.findAll({ order: [["createdAt", "DESC"]] });
    res.render("customers.xian", {
      title: "InventoryX - Customers / Buyers",
      customers,
      customerCount: customers.length
    });
  } catch (error) {
    console.error("Error loading customers:", error);
    res.status(500).send("Unable to load customers. Check the database connection and try again.");
  }
};

export const addCustomer = async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const contactPerson = typeof req.body.contactPerson === "string" ? req.body.contactPerson.trim() : "";
  const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
  const phone = typeof req.body.phone === "string" ? req.body.phone.trim() : "";

  if (!name || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    req.flash("error_msg", "Enter a customer name and a valid email address.");
    return res.redirect("/customers");
  }

  try {
    await Customer.create({
      name,
      contactPerson: contactPerson || null,
      email: email || null,
      phone: phone || null
    });
    req.flash("success_msg", "School/customer added.");
    return res.redirect("/customers");
  } catch (error) {
    console.error("Error adding customer:", error);
    req.flash("error_msg", "Unable to save the school/customer. Check the database connection and try again.");
    return res.redirect("/customers");
  }
};

export const messagesPage = (req, res) => {
  res.render("messages.xian", { title: "InventoryX - Messages" });
};

export const integrationsPage = async (req, res) => {
  try {
    const integrations = await Integration.findAll({ order: [["createdAt", "DESC"]] });
    const integrationRows = integrations.map((integration) => {
      const item = integration.get({ plain: true });
      item.statusClass = item.status.toLowerCase();
      item.createdAt = new Date(item.createdAt).toISOString().slice(0, 10);
      return item;
    });
    res.render("integrations.xian", {
      title: "InventoryX - Integrations",
      integrations: integrationRows,
      pendingCount: integrations.filter((item) => item.status === "Pending").length,
      activeCount: integrations.filter((item) => item.status === "Active").length,
      failedCount: integrations.filter((item) => item.status === "Failed").length
    });
  } catch (error) {
    console.error("Error loading integrations:", error);
    res.status(500).send("Unable to load integrations. Check the database connection and try again.");
  }
};

export const addIntegration = async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const type = typeof req.body.type === "string" ? req.body.type.trim() : "";

  if (!name || !type) {
    req.flash("error_msg", "Enter an integration name and type.");
    return res.redirect("/integrations");
  }

  try {
    await Integration.create({ name, type, status: "Pending" });
    req.flash("success_msg", "Integration request added as pending.");
    return res.redirect("/integrations");
  } catch (error) {
    console.error("Error adding integration:", error);
    req.flash("error_msg", "Unable to save the integration. Check the database connection and try again.");
    return res.redirect("/integrations");
  }
};

export const analyticsPage = async (req, res) => {
  try {
    const items = await Inventory.findAll();
    const totalStock = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const categoryTotals = new Map();
    items.forEach((item) => {
      const category = item.category || "Uncategorized";
      categoryTotals.set(category, (categoryTotals.get(category) || 0) + Number(item.quantity || 0));
    });
    const topCategory = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1])[0];
    res.render("analytics.xian", { 
      title: "InventoryX - School Supplies Analytics",
      totalStock,
      topCategory: topCategory ? topCategory[0] : "No categories",
      topCategoryStock: topCategory ? topCategory[1] : 0,
      lowStockCount: items.filter((item) => Number(item.quantity) <= 20).length
    });
  } catch (error) {
    console.error("Error loading analytics:", error);
    res.status(500).send("Unable to load analytics. Check the database connection and try again.");
  }
};

export const exportInventoryReport = async (req, res) => {
  try {
    const items = await Inventory.findAll({ order: [["id", "ASC"]] });
    const csvCell = (value) => {
      let text = String(value ?? "");
      if (/^[\t\r ]*[=+\-@]/.test(text)) text = `'${text}`;
      return `"${text.replace(/"/g, '""')}"`;
    };
    const rows = [
      ["ID", "Product", "SKU", "Category", "Price", "Quantity", "Status"],
      ...items.map((item) => [
        item.id,
        item.name,
        item.sku,
        item.category || "",
        item.price,
        item.quantity,
        Number(item.quantity) === 0 ? "Out of Stock" : Number(item.quantity) <= 20 ? "Low Stock" : "In Stock"
      ])
    ];

    res.attachment("inventory-report.csv");
    res.type("text/csv").send(rows.map((row) => row.map(csvCell).join(",")).join("\r\n"));
  } catch (error) {
    console.error("Error exporting inventory report:", error);
    res.status(500).send("Unable to export the inventory report. Check the database connection and try again.");
  }
};

export const invoicePage = async (req, res) => {
  try {
    const [customers, products, invoices] = await Promise.all([
      Customer.findAll({ order: [["name", "ASC"]] }),
      Inventory.findAll({ order: [["name", "ASC"]] }),
      Invoice.findAll({ include: [Customer, Inventory], order: [["createdAt", "DESC"]] })
    ]);

    const invoiceRows = invoices.map((invoice) => ({
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      customerName: invoice.Customer.name,
      supplyCategory: invoice.inventory.category || "Uncategorized",
      dueDate: invoice.dueDate,
      totalAmount: Number(invoice.totalAmount).toFixed(2),
      status: invoice.status,
      statusClass: invoice.status === "Paid" ? "paid" : "unpaid"
    }));
    const paidTotal = invoices
      .filter((invoice) => invoice.status === "Paid")
      .reduce((sum, invoice) => sum + Number(invoice.totalAmount), 0);
    const unpaidTotal = invoices
      .filter((invoice) => invoice.status === "Unpaid")
      .reduce((sum, invoice) => sum + Number(invoice.totalAmount), 0);
    const overdueCount = invoices.filter((invoice) =>
      invoice.status === "Unpaid" && invoice.dueDate < new Date().toISOString().slice(0, 10)
    ).length;

    res.render("invoice.xian", {
      title: "InventoryX - Invoices & Receipts",
      customers,
      products,
      invoices: invoiceRows,
      canCreateInvoice: customers.length > 0 && products.length > 0,
      paidTotal: paidTotal.toFixed(2),
      unpaidTotal: unpaidTotal.toFixed(2),
      overdueCount,
      invoiceCount: invoices.length
    });
  } catch (error) {
    console.error("Error loading invoices:", error);
    res.status(500).send("Unable to load invoices. Check the database connection and try again.");
  }
};

export const createInvoice = async (req, res) => {
  const customerId = Number(req.body.customerId);
  const inventoryId = Number(req.body.inventoryId);
  const quantity = Number(req.body.quantity);
  const dueDate = typeof req.body.dueDate === "string" ? req.body.dueDate : "";
  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(dueDate) ? new Date(`${dueDate}T00:00:00.000Z`) : null;

  if (!Number.isSafeInteger(customerId) || customerId < 1 ||
      !Number.isSafeInteger(inventoryId) || inventoryId < 1 ||
      !Number.isInteger(quantity) || quantity < 1 ||
      !parsedDate || !Number.isFinite(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== dueDate) {
    req.flash("error_msg", "Choose a customer and product, enter a valid quantity, and select a valid due date.");
    return res.redirect("/invoice");
  }

  try {
    await sequelize.transaction(async (transaction) => {
      const customer = await Customer.findByPk(customerId, { transaction });
      if (!customer) throw new Error("CUSTOMER_NOT_FOUND");

      const product = await Inventory.findByPk(inventoryId, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!product) throw new Error("PRODUCT_NOT_FOUND");

      const availableStock = Number(product.quantity);
      if (quantity > availableStock) throw new Error("INSUFFICIENT_STOCK");

      const unitPrice = Number(product.price);
      const totalAmount = Number((unitPrice * quantity).toFixed(2));
      if (!Number.isFinite(totalAmount) || totalAmount > 99999999.99) {
        throw new Error("INVOICE_TOTAL_TOO_LARGE");
      }

      await Invoice.create({
        invoiceNumber: `INV-${randomUUID().slice(0, 8).toUpperCase()}`,
        customerId,
        inventoryId,
        quantity,
        unitPrice,
        totalAmount,
        dueDate,
        status: "Unpaid"
      }, { transaction });
      await product.update({ quantity: availableStock - quantity }, { transaction });
    });

    req.flash("success_msg", "Supply invoice created and inventory stock updated.");
  } catch (error) {
    const messages = {
      CUSTOMER_NOT_FOUND: "The selected customer was not found.",
      PRODUCT_NOT_FOUND: "The selected product was not found.",
      INSUFFICIENT_STOCK: "There is not enough stock to create this invoice.",
      INVOICE_TOTAL_TOO_LARGE: "The invoice total exceeds the allowed amount."
    };
    if (messages[error.message]) {
      req.flash("error_msg", messages[error.message]);
    } else {
      console.error("Error creating invoice:", error);
      req.flash("error_msg", "Unable to create the invoice. Check the database connection and try again.");
    }
  }

  return res.redirect("/invoice");
};

export const discountPage = (req, res) => {
  res.render("discount.xian", { title: "InventoryX - Discounts" });
};