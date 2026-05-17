const mongoose = require("mongoose");

const deviceSchema = new mongoose.Schema({
  name: String,
  deviceId: String,
  status: {
    type: Boolean,
    default: false   // OFF by default
  },
  userId: String
});

module.exports = mongoose.model("Device", deviceSchema);