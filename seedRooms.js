/** @format */

require("dotenv").config();
const mongoose = require("mongoose");
const Room = require("./models/Room");

// Paste one image URL per type between the quotes.
const IMAGES = {
  Single: [
    "https://images.unsplash.com/photo-1631049035182-249067d7618e?w=1200&h=800&fit=crop&q=80",
    "https://images.pexels.com/photos/39333414/pexels-photo-39333414.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    "https://images.pexels.com/photos/36852493/pexels-photo-36852493.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  ],
  Double: [
    "https://images.unsplash.com/photo-1790774888379-dd545dfa3343?w=1200&h=800&fit=crop&q=80",
    "https://images.unsplash.com/photo-1731336478850-6bce7235e320?w=1200&h=800&fit=crop&q=80",
    "https://images.pexels.com/photos/27626182/pexels-photo-27626182.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  ],
  Suite: [
    "https://images.unsplash.com/photo-1777169794972-12095816073b?w=1200&h=800&fit=crop&q=80",
    "https://images.pexels.com/photos/34769651/pexels-photo-34769651.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    "https://images.pexels.com/photos/35868592/pexels-photo-35868592.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  ],
};

const rooms = [
  {
    roomNumber: "101",
    type: "Single",
    pricePerNight: 1200,
    capacity: 1,
    description:
      "Compact budget single with a comfortable bed, AC and free Wi-Fi.",
  },
  {
    roomNumber: "102",
    type: "Single",
    pricePerNight: 1800,
    capacity: 1,
    description:
      "Standard single room with a work desk, AC and a private bathroom.",
  },
  {
    roomNumber: "103",
    type: "Single",
    pricePerNight: 2000,
    capacity: 1,
    description:
      "Quiet single room facing the garden, ideal for solo travellers.",
  },
  {
    roomNumber: "104",
    type: "Single",
    pricePerNight: 2200,
    capacity: 1,
    description:
      "Single room with a large work desk, ergonomic chair and fast Wi-Fi.",
  },
  {
    roomNumber: "105",
    type: "Single",
    pricePerNight: 2500,
    capacity: 1,
    description: "Premium single with a smart TV, mini fridge and city views.",
  },
  {
    roomNumber: "106",
    type: "Single",
    pricePerNight: 2800,
    capacity: 1,
    description: "Top-floor single with a balcony and a tea and coffee maker.",
  },

  {
    roomNumber: "201",
    type: "Double",
    pricePerNight: 2200,
    capacity: 2,
    description: "Economy double room with one queen bed, AC and free Wi-Fi.",
  },
  {
    roomNumber: "202",
    type: "Double",
    pricePerNight: 3000,
    capacity: 2,
    description:
      "Standard double with a king bed, smart TV and a private bathroom.",
  },
  {
    roomNumber: "203",
    type: "Double",
    pricePerNight: 3200,
    capacity: 2,
    description:
      "Twin-bed double, perfect for friends or colleagues sharing a room.",
  },
  {
    roomNumber: "204",
    type: "Double",
    pricePerNight: 3500,
    capacity: 2,
    description: "Double room with a city view and a seating area.",
  },
  {
    roomNumber: "205",
    type: "Double",
    pricePerNight: 3900,
    capacity: 3,
    description:
      "Deluxe double with a garden-facing balcony and an extra bed on request.",
  },
  {
    roomNumber: "206",
    type: "Double",
    pricePerNight: 4500,
    capacity: 4,
    description:
      "Spacious family room with two double beds, ideal for 3 to 4 guests.",
  },
  {
    roomNumber: "207",
    type: "Double",
    pricePerNight: 5200,
    capacity: 4,
    description: "Family room with a sofa, a mini fridge and a large bathroom.",
  },

  {
    roomNumber: "301",
    type: "Suite",
    pricePerNight: 6500,
    capacity: 3,
    description: "Junior suite with a separate sitting area and a king bed.",
  },
  {
    roomNumber: "302",
    type: "Suite",
    pricePerNight: 8000,
    capacity: 3,
    description:
      "Executive suite with a lounge, a work desk and complimentary breakfast.",
  },
  {
    roomNumber: "303",
    type: "Suite",
    pricePerNight: 9000,
    capacity: 2,
    description:
      "Honeymoon suite with a decorated king bed, a bathtub and a private balcony.",
  },
  {
    roomNumber: "304",
    type: "Suite",
    pricePerNight: 11000,
    capacity: 4,
    description:
      "Family suite with two bedrooms, a living room and a kitchenette.",
  },
  {
    roomNumber: "305",
    type: "Suite",
    pricePerNight: 15000,
    capacity: 4,
    description:
      "Presidential suite with panoramic views, a private lounge and butler service.",
  },
  {
    roomNumber: "306",
    type: "Suite",
    pricePerNight: 18000,
    capacity: 4,
    description:
      "Penthouse suite on the top floor with a terrace and a jacuzzi.",
  },
];

async function main() {
  const uri =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    process.env.MONGO_URL ||
    process.env.DATABASE_URL;

  if (!uri) {
    console.error(
      "No database address found in .env. Check the variable name used in server.js.",
    );
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("MongoDB connected");

  let added = 0;
  let skipped = 0;

  const counters = {};

  for (const r of rooms) {
    const list = IMAGES[r.type] || [];
    const n = counters[r.type] || 0;
    counters[r.type] = n + 1;
    const photo = list.length ? [list[n % list.length]] : [];

    const exists = await Room.findOne({ roomNumber: r.roomNumber });
    if (exists) {
      exists.images = photo;
      await exists.save();
      skipped++;
      console.log("Updated photo for " + r.roomNumber + " (" + r.type + ")");
      continue;
    }
    await Room.create({
      ...r,
      images: photo,
      isAvailable: true,
    });
    added++;
    console.log("Added " + r.roomNumber + " (" + r.type + ")");
  }

  console.log("Done. Added " + added + ", skipped " + skipped + ".");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
