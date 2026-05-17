const express = require("express");
const router = express.Router();
const Device = require("../models/Device");

// Add device
router.post("/add", async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ message: "Please login first" });
    }

    const { name, deviceId } = req.body;
    
    //validation -> all fields must be filled
    if (!name || !deviceId) {
      return res.status(400).json({ message: "All fields required" });
    }

    //prevent duplicate devices
    const existing = await Device.findOne({
      deviceId,
      userId: req.session.user._id,
    });

    if (existing) {
      return res.status(400).json({ message: "Device already exists" });
    }

    const newDevice = new Device({
      name,
      deviceId,
      userId: req.session.user._id,
    });

    await newDevice.save();
    res.json({ message: "Device added successfully", newDevice });
  } catch (err) {
    res.status(500).json(err);
  }
});

// Get user devices
router.get("/", async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ message: "Please login first" });
    }

    const devices = await Device.find({ userId: req.session.user._id });
    res.json(devices);
  } catch (err) {
    res.status(500).json(err);
  }
});

// Toggle ON/OFF
router.post("/toggle", async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ message: "Please login first" });
    }

    const { deviceId } = req.body;

    const device = await Device.findOne({
      deviceId,
      userId: req.session.user._id,
    });

    if (!device) {
      return res.status(404).json({ message: "Device not found" });
    }

    device.status = !device.status;
    await device.save();

    res.json(device);
  } catch (err) {
    res.status(500).json(err);
  }
});

// ❌ Delete device
router.delete("/delete/:id", async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ message: "Please login first" });
    }

    const device = await Device.findOneAndDelete({
      _id: req.params.id,
      userId: req.session.user._id,
    });

    if (!device) {
      return res.status(404).json({ message: "Device not found" });
    }

    res.json({ message: "Device deleted successfully" });

  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;
