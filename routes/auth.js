import express from 'express'

import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import pool from '../db.js';
// const pool = ("./db");

const router = express.Router();


// 🔹 SIGNUP

router.post("/signup", async (req, res) => {
  const client = await pool.connect(); // for transaction

  try {
    const { email, password, plan } = req.body;

    // 🔴 validation
    if (!email || !password) {
      return res.status(400).json({ message: "Email & password required" });
    }

    await client.query("BEGIN"); // 🔥 start transaction

    // 1️⃣ Insert user
    const userResult = await client.query(
      `INSERT INTO users (email, password)
       VALUES ($1, $2)
       RETURNING id, email`,
      [email, await bcrypt.hash(password, 10)]
    );

    const user = userResult.rows[0];

    // 2️⃣ Generate API key
    const apiKey = uuidv4();

    await client.query(
      `INSERT INTO api_keys (user_id, api_key, is_active)
       VALUES ($1, $2, true)`,
      [user.id, apiKey]
    );

    // 3️⃣ Get plan_id from plans table
    const planResult = await client.query(
      `SELECT id FROM plans WHERE name = $1`,
      [plan || "free"]
    );

    if (planResult.rows.length === 0) {
      throw new Error("Invalid plan");
    }

    const planId = planResult.rows[0].id;

    // 4️⃣ Insert into user_plans
    await client.query(
      `INSERT INTO user_plans (user_id, plan_id)
       VALUES ($1, $2)`,
      [user.id, planId]
    );

    await client.query("COMMIT"); // ✅ success

    res.status(201).json({
      message: "User created successfully",
      user,
      apiKey,
      plan: plan || "free"
    });

  } catch (err) {
    await client.query("ROLLBACK"); // ❌ rollback on error

    if (err.code === "23505") {
      return res.status(400).json({ message: "Email already exists" });
    }

    res.status(500).json({ error: err.message });

  } finally {
    client.release(); // 🔥 always release connection
  }
});


  // 🔹 LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query(
      `SELECT u.*, p.name as plan_name 
       FROM users u
       LEFT JOIN user_plans up ON u.id = up.user_id
       LEFT JOIN plans p ON up.plan_id = p.id
       WHERE u.email=$1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, plan: user.plan_name || 'free' },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
          id: user.id,
          email: user.email,
          plan: user.plan_name || 'free'
      }
    });


  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
