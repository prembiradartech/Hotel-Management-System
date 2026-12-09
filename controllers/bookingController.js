/** @format */

const crypto = require("crypto");
const Booking = require("../models/Booking");
const Room = require("../models/Room");

// Short booking code like HMS-4F7K2 (no 0, O, 1, I so it is easy to read out)
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

async function generateBookingCode() {
  for (let attempt = 0; attempt < 10; attempt++) {
    let suffix = "";
    for (const byte of crypto.randomBytes(5)) {
      suffix += CODE_CHARS[byte % CODE_CHARS.length];
    }
    const code = `HMS-${suffix}`;
    const exists = await Booking.exists({ bookingCode: code });
    if (!exists) return code;
  }
  return `HMS-${Date.now().toString(36).toUpperCase()}`;
}

exports.createBooking = async (req, res) => {
  try {
    const { room, checkIn, checkOut, guests } = req.body;

    if (typeof room !== "string" || !/^[a-f\d]{24}$/i.test(room)) {
      return res.status(400).json({ message: "Invalid room" });
    }

    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1) {
      return res.status(400).json({ message: "Guests must be at least 1" });
    }

    if (isNaN(new Date(checkIn)) || isNaN(new Date(checkOut))) {
      return res.status(400).json({ message: "Please choose valid dates" });
    }
    const roomData = await Room.findById(room);

    if (!roomData) {
      return res.status(404).json({ message: "Room not found" });
    }

    if (!roomData.isAvailable) {
      return res.status(400).json({ message: "Room is not available" });
    }
    if (Number(guests) > roomData.capacity) {
      return res.status(400).json({ message: "Too many guests for this room" });
    }
    const start = new Date(checkIn);
    const end = new Date(checkOut);

    if (end <= start) {
      return res
        .status(400)
        .json({ message: "Check-out must be after check-in" });
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (start < today) {
      return res
        .status(400)
        .json({ message: "Check-in date cannot be in the past" });
    }

    const overlap = await Booking.findOne({
      room,
      status: { $ne: "Cancelled" },
      checkIn: { $lt: end },
      checkOut: { $gt: start },
    });

    if (overlap) {
      return res
        .status(400)
        .json({ message: "Room is already booked for these dates" });
    }

    const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const totalPrice = nights * roomData.pricePerNight;
    const bookingCode = await generateBookingCode();

    const booking = await Booking.create({
      bookingCode,
      user: req.user._id,
      room,
      checkIn: start,
      checkOut: end,
      guests,
      totalPrice,
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("room", "roomNumber type pricePerNight")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (booking.status !== "Pending" && booking.status !== "Confirmed") {
      return res.status(400).json({
        message: "Only pending or confirmed bookings can be cancelled",
      });
    }

    booking.status = "Cancelled";
    if (booking.paymentStatus === "Paid") {
      booking.paymentStatus = "Refunded";
    }
    await booking.save();

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("room", "roomNumber type pricePerNight")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.payBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (booking.status === "Cancelled") {
      return res
        .status(400)
        .json({ message: "Cancelled booking cannot be paid" });
    }

    if (booking.paymentStatus === "Paid") {
      return res.status(400).json({ message: "Booking is already paid" });
    }

    booking.paymentStatus = "Paid";
    booking.status = "Confirmed";
    await booking.save();

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["Pending", "Confirmed", "Cancelled", "Completed"];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    booking.status = status;
    if (status === "Cancelled" && booking.paymentStatus === "Paid") {
      booking.paymentStatus = "Refunded";
    }
    await booking.save();

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getRoomBookedDates = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const bookings = await Booking.find({
      room: req.params.roomId,
      status: { $ne: "Cancelled" },
      checkOut: { $gte: today },
    })
      .select("checkIn checkOut -_id")
      .sort({ checkIn: 1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const totalRooms = await Room.countDocuments();
    const availableRooms = await Room.countDocuments({ isAvailable: true });
    const totalBookings = await Booking.countDocuments();

    const statuses = ["Pending", "Confirmed", "Cancelled", "Completed"];
    const byStatus = {};
    for (const s of statuses) {
      byStatus[s] = await Booking.countDocuments({ status: s });
    }

    const revenueResult = await Booking.aggregate([
      { $match: { paymentStatus: "Paid", status: { $ne: "Cancelled" } } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]);
    const revenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    res.json({
      totalRooms,
      availableRooms,
      totalBookings,
      byStatus,
      revenue,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
