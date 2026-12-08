/** @format */

const express = require("express");
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAllBookings,
  payBooking,
  updateBookingStatus,
  getRoomBookedDates,
  getDashboardStats,
} = require("../controllers/bookingController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.post("/", protect, createBooking);
router.get("/stats/summary", protect, adminOnly, getDashboardStats);
router.get("/my", protect, getMyBookings);
router.put("/:id/cancel", protect, cancelBooking);
router.put("/:id/status", protect, adminOnly, updateBookingStatus);
router.put("/:id/pay", protect, payBooking);
router.get("/", protect, adminOnly, getAllBookings);
router.get("/room/:roomId/dates", getRoomBookedDates);

module.exports = router;
