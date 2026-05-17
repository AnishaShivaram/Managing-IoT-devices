const express = require("express");
const router = express.Router();
const User = require("../models/User");

// Register
router.post("/register", async (req, res) => {
  const { username, password } = req.body;

  const user = new User({ username, password });
  await user.save();

  res.send("User registered");
});

// Login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });

  if (!user) {
    return res.status(400).send("User not found");
  }

  if (user.password !== password) {
    return res.status(400).send("Invalid password");
  }

  req.session.user = user;
  res.send("Login successful");
});

// Profile
router.get("/profile", (req, res) => {
  if (req.session.user) {
    res.json(req.session.user);
  } else {
    res.send("Not logged in");
  }
});

module.exports = router;