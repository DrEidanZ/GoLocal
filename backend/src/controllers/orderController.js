const { randomUUID } = require("node:crypto");
const { pool } = require("../db");

const ORDER_STATUSES = ["Placed", "Preparing", "On the way", "Delivered"];

const formatOrder = (order) => ({
  ...order,
  total: Number(order.total),
});

const getOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM orders
       WHERE "userId" = $1
       ORDER BY "createdAt" DESC`,
      [req.user.id]
    );
    return res.json(result.rows.map(formatOrder));
  } catch (error) {
    console.error("Error fetching orders:", error);
    return res.status(500).json({ message: "Failed to fetch orders." });
  }
};

const getMyOrders = getOrders;

const getOrder = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM orders WHERE id = $1 AND "userId" = $2',
      [req.params.id, req.user.id]
    );
    const order = result.rows[0];

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    return res.json(formatOrder(order));
  } catch (error) {
    console.error("Error fetching order:", error);
    return res.status(500).json({ message: "Failed to fetch order." });
  }
};

const createOrder = async (req, res) => {
  try {
    const { restaurantId, restaurantName, items, total } = req.body || {};
    const normalizedTotal = Number(total);

    if (
      !restaurantId ||
      typeof restaurantName !== "string" ||
      !restaurantName.trim() ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50 ||
      !Number.isFinite(normalizedTotal) ||
      normalizedTotal < 0
    ) {
      return res.status(400).json({
        message: "Provide a restaurant, valid order items, and a valid total.",
      });
    }

    const normalizedItems = [];
    for (const item of items) {
      const name = typeof item?.name === "string" ? item.name.trim() : "";
      const quantity = Number(item?.quantity);
      const price = Number(item?.price);
      // Optional: a check-in date, delivery address or ride destination.
      const details = item?.details ?? "";

      if (
        !name || name.length > 120 ||
        !Number.isInteger(quantity) || quantity < 1 || quantity > 99 ||
        !Number.isFinite(price) || price < 0 ||
        typeof details !== "string" || details.trim().length > 200
      ) {
        return res.status(400).json({
          message: "One or more order items contain invalid information.",
        });
      }

      normalizedItems.push({
        name,
        quantity,
        price,
        ...(details.trim() && { details: details.trim() }),
      });
    }

    const result = await pool.query(
      `INSERT INTO orders (
        id, "userId", "restaurantId", "restaurantName", items, total, status, "createdAt"
      )
      VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)
      RETURNING *`,
      [
        randomUUID(),
        req.user.id,
        String(restaurantId),
        restaurantName.trim().slice(0, 160),
        JSON.stringify(normalizedItems),
        normalizedTotal,
        "Placed",
        new Date(),
      ]
    );

    const order = formatOrder(result.rows[0]);
    res.status(201).json({ message: "Order created successfully.", order });

    // Demo delivery progression. These timers are illustrative and reset if the server restarts.
    const transitions = [
      { status: "Preparing", delay: 10000 },
      { status: "On the way", delay: 20000 },
      { status: "Delivered", delay: 30000 },
    ];

    transitions.forEach(({ status, delay }) => {
      setTimeout(async () => {
        try {
          await pool.query(
            'UPDATE orders SET status = $1 WHERE id = $2 AND "userId" = $3',
            [status, order.id, req.user.id]
          );
        } catch (error) {
          console.error(`Error updating order to ${status}:`, error.message);
        }
      }, delay);
    });
  } catch (error) {
    console.error("Error creating order:", error);
    return res.status(500).json({ message: "Failed to create order." });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid order status." });
    }

    const result = await pool.query(
      `UPDATE orders
       SET status = $1
       WHERE id = $2 AND "userId" = $3
       RETURNING *`,
      [status, req.params.id, req.user.id]
    );
    const order = result.rows[0];

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    return res.json({
      message: "Order status updated successfully.",
      order: formatOrder(order),
    });
  } catch (error) {
    console.error("Error updating order status:", error);
    return res.status(500).json({ message: "Failed to update order status." });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM orders WHERE id = $1 AND "userId" = $2 RETURNING id',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Order not found." });
    }

    return res.json({ message: "Order deleted successfully." });
  } catch (error) {
    console.error("Error deleting order:", error);
    return res.status(500).json({ message: "Failed to delete order." });
  }
};

module.exports = {
  getOrders,
  getMyOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  deleteOrder,
};
