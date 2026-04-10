const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Chat = require("../models/chat");
const { JWT_SECRET } = require("../middleware/Auth");

const SALT_ROUNDS = 10;

// POST /api/auth/signup
// Body: { name, phone, password }
router.post("/signup", async (req, res) => {
  try {
    const { name, phone, password } = req.body;

    if (!name || !phone || !password) {
      return res
        .status(400)
        .json({ error: "Name, phone, and password are required" });
    }

    // Check if phone already exists
    const existing = await Chat.findOne({ where: { phone } });
    if (existing) {
      return res
        .status(409)
        .json({ error: "Phone number already registered. Please sign in." });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Auto-generate initials from name
    const initials = name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    const user = await Chat.create({
      name,
      phone,
      password: hashedPassword,
      initials,
    });

    const token = jwt.sign(
      { id: user.id, name: user.name, phone: user.phone },
      JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.status(201).json({
      message: "Signup successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        initials: user.initials,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/signin
// Body: { phone, password }
router.post("/signin", async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ error: "Phone and password are required" });
    }

    const user = await Chat.findOne({ where: { phone } });
    if (!user) {
      return res.status(404).json({
        error: "No account found with this phone number. Please sign up.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Incorrect password" });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, phone: user.phone },
      JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.json({
      message: "Signin successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        initials: user.initials,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
