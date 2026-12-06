
// =====================================
// APNA GAON MARKET - BACKEND SERVER
// Node.js + Express + PostgreSQL
// =====================================

const express = require("express");
const { Pool } = require("pg");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 10000;

// JSON डेटा और फोटो के लिए सीमा
app.use(express.json({ limit: "5mb" }));

// PostgreSQL Database Connection
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database:  process.env.DB_NAME,
    password: String(process.env.DB_PASSWORD),
    port: Number(process.env.DB_PORT) || 5432
});

// Frontend की public फाइलें उपलब्ध कराना
app.use(express.static(path.join(__dirname, "public")));

// =====================================
// DATABASE CONNECTION CHECK
// =====================================

pool.query("SELECT NOW()")
    .then(() => {
        console.log("PostgreSQL Database Connected!");
    })
    .catch(error => {
        console.error("Database Connection Error:", error.message);
    });

// =====================================
// GET ALL PRODUCTS
// =====================================
app.get('/',(req,res) => {
    res.sendFile(path.join(__dirname,'public',
        'index.html'));
       });
app.get("/api/products", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM products ORDER BY created_at DESC"
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "सामान की जानकारी प्राप्त नहीं हो सकी।"
        });
    }
});

// =====================================
// ADD NEW PRODUCT
// =====================================

app.post("/api/products", async (req, res) => {
    try {
        const {
            name,
            price,
            category,
            description,
            seller,
            phone,
            image
        } = req.body;

        // जरूरी जानकारी की जाँच
        if (
            !name || !price || Number(price) <= 0 ||
            !category || !description || !seller ||
            !/^[0-9]{10}$/.test(String(phone)) ||
            !image || typeof image !== "string" ||
            !image.startsWith("data:image/")
        ) {
            return res.status(400).json({
                message: "कृपया सही जानकारी और फोटो भेजें।"
            });
        }

        // Database में नया सामान सेव करना
        const result = await pool.query(
            `INSERT INTO products
            (name, price, category, description, seller, phone, image)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [
                name,
                Number(price),
                category,
                description,
                seller,
                phone,
                image
            ]
        );

        res.status(201).json({
            message: "सामान सफलतापूर्वक अपलोड हुआ!",
            product: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "सामान सेव नहीं हो सका।"
        });
    }
});

// =====================================
// DELETE PRODUCT
// =====================================

app.delete("/api/products/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "गलत Product ID।"
            });
        }

        const result = await pool.query(
            "DELETE FROM products WHERE id = $1 RETURNING id",
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "यह सामान नहीं मिला।"
            });
        }

        res.json({
            message: "सामान हटा दिया गया।"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "सामान हटाया नहीं जा सका।"
        });
    }
});

// =====================================
// START SERVER
// =====================================

app.listen(PORT, () => {
    console.log(`Apna Gaon Market चल रहा है: http://localhost:${PORT}`);
});
