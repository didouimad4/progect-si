const express = require("express");
const router = express.Router();

const { signup, login } = require("../Service//user.Service");

// SIGN UP
router.post("/signup", async (req, res) => {
  try {
    const user = await signup(req.body);
    res.status(201).json(user);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const ok = await login(req.body);
    res.json({ success: ok });
  } catch (e) {
    res.status(401).json({ message: e.message });
  }
});

module.exports = router;
