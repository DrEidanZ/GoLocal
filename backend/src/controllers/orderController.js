
const { pool } = require("../db");

const formatOrder = (order) => ({
  ...order,
  total: Number(order.total),
});

const getOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM orders
       ORDER BY "createdAt" DESC`
    );

    res.json(result.rows.map(formatOrder));
  } catch (error) {
    console.error("Error fetching orders:", error);

    res.status(500).json({
      message: "Failed to fetch orders.",
    });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM orders
       WHERE "userId" = $1
       ORDER BY "createdAt" DESC`,
      [req.user.id]
    );

    res.json(result.rows.map(formatOrder));
  } catch (error) {
    console.error("Error fetching user orders:", error);

    res.status(500).json({
      message: "Failed to fetch your orders.",
    });
  }
};

const getOrder = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM orders WHERE id = $1",
      [req.params.id]
    );

    const order = result.rows[0];

    if (!order) {
      return res.status(404).json({
        message: "Order not found.",
      });
    }

    res.json(formatOrder(order));
  } catch (error) {
    console.error("Error fetching order:", error);

    res.status(500).json({
      message: "Failed to fetch order.",
    });
  }
};

const createOrder = async (req, res) => {
  try {
    const {
      restaurantId,
      restaurantName,
      items,
      total,
    } = req.body;

    if (
      !restaurantId ||
      !restaurantName ||
      !items ||
      total === undefined
    ) {
      return res.status(400).json({
        message: "Restaurant, items, and total are required.",
      });
    }

    const result = await pool.query(
      `INSERT INTO orders (
        id,
        "userId",
        "restaurantId",
        "restaurantName",
        items,
        total,
        status,
        "createdAt"
      )
      VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)
      RETURNING *`,
      [
        Date.now().toString(),
        req.user.id,
        restaurantId,
        restaurantName,
        JSON.stringify(items),
        Number(total),
        "Placed",
        new Date(),
      ]
    );

    const order = formatOrder(result.rows[0]);

    res.status(201).json({
      message: "Order created successfully.",
      order,
    });

    setTimeout(async () => {
      try {
        await pool.query(
          "UPDATE orders SET status = $1 WHERE id = $2",
          ["Preparing", order.id]
        );
      } catch (error) {
        console.error(
          "Error updating order to Preparing:",
          error
        );
      }
    }, 10000);

    setTimeout(async () => {
      try {
        await pool.query(
          "UPDATE orders SET status = $1 WHERE id = $2",
          ["On the way", order.id]
        );
      } catch (error) {
        console.error(
          "Error updating order to On the way:",
          error
        );
      }
    }, 20000);

    setTimeout(async () => {
      try {
        await pool.query(
          "UPDATE orders SET status = $1 WHERE id = $2",
          ["Delivered", order.id]
        );
      } catch (error) {
        console.error(
          "Error updating order to Delivered:",
          error
        );
      }
    }, 30000);
  } catch (error) {
    console.error("Error creating order:", error);

    res.status(500).json({
      message: "Failed to create order.",
    });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE orders
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [req.body.status, req.params.id]
    );

    const order = result.rows[0];

    if (!order) {
      return res.status(404).json({
        message: "Order not found.",
      });
    }

    res.json({
      message: "Order status updated successfully.",
      order: formatOrder(order),
    });
  } catch (error) {
    console.error("Error updating order status:", error);

    res.status(500).json({
      message: "Failed to update order status.",
    });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM orders WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found.",
      });
    }

    res.json({
      message: "Order deleted successfully.",
    });
  } catch (error) {
    console.error("Error deleting order:", error);

    res.status(500).json({
      message: "Failed to delete order.",
    });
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
