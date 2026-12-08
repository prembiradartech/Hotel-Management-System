/** @format */

const Room = require("../models/Room");
const Booking = require("../models/Booking");

exports.getRooms = async (req, res) => {
  try {
    const { checkIn, checkOut } = req.query;
    const filter = {};

    if (checkIn && checkOut) {
      const start = new Date(checkIn);
      const end = new Date(checkOut);

      if (isNaN(start) || isNaN(end) || end <= start) {
        return res.status(400).json({ message: "Please choose valid dates" });
      }

      const bookedRoomIds = await Booking.find({
        status: { $ne: "Cancelled" },
        checkIn: { $lt: end },
        checkOut: { $gt: start },
      }).distinct("room");

      filter._id = { $nin: bookedRoomIds };
      filter.isAvailable = true;
    }

    const rooms = await Room.find(filter).sort({ createdAt: -1 });
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createRoom = async (req, res) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json(room);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Room number already exists" });
    }
    res.status(400).json({ message: err.message });
  }
};

exports.updateRoom = async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }
    res.json(room);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Room number already exists" });
    }
    res.status(400).json({ message: err.message });
  }
};

exports.deleteRoom = async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }
    res.json({ message: "Room deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
