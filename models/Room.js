/** @format */

const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  type: {
    type: String,
    required: true,
    enum: ["Single", "Double", "Suite"],
  },
  pricePerNight: {
    type: Number,
    required: true,
    min: 0,
  },
  capacity: {
  type: Number,
  required: true,
  min: 1
},
isAvailable: {
  type: Boolean,
  default: true
},
description: {
  type: String
},
images: [String],
}, { timestamps: true 
});
module.exports = mongoose.model("Room", roomSchema);
