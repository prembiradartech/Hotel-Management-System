/** @format */

import { useEffect, useState } from "react";
import api from "../api";

function RoomCard({ room }) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = user?.role === "admin";
  const [editing, setEditing] = useState(false);
  const [editPrice, setEditPrice] = useState(room.pricePerNight);
  const [editCapacity, setEditCapacity] = useState(room.capacity);
  const [editDescription, setEditDescription] = useState(
    room.description || "",
  );
  const [editAvailable, setEditAvailable] = useState(room.isAvailable);
  const [bookedDates, setBookedDates] = useState([]);
  useEffect(() => {
    const loadBookedDates = async () => {
      try {
        const res = await api.get(`/bookings/room/${room._id}/dates`);
        setBookedDates(res.data);
      } catch (err) {
        setBookedDates([]);
      }
    };

    loadBookedDates();
  }, [room._id]);
  const handleBook = async () => {
    setMessage("");
    try {
      await api.post("/bookings", {
        room: room._id,
        checkIn,
        checkOut,
        guests: Number(guests),
      });
      setIsError(false);
      setMessage("Booking created!");
    } catch (err) {
      setIsError(true);
      setMessage(err.response?.data?.message || "Booking failed");
    }
  };

  const handleSave = async () => {
    try {
      await api.put(`/rooms/${room._id}`, {
        pricePerNight: Number(editPrice),
        capacity: Number(editCapacity),
        description: editDescription,
        isAvailable: editAvailable,
      });
      window.location.reload();
    } catch (err) {
      setIsError(true);
      setMessage(err.response?.data?.message || "Could not update room");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete room ${room.roomNumber}?`)) return;

    try {
      await api.delete(`/rooms/${room._id}`);
      window.location.reload();
    } catch (err) {
      setIsError(true);
      setMessage(err.response?.data?.message || "Could not delete room");
    }
  };

  return (
    <div className="card">
      {room.images && room.images.length > 0 && (
        <img
          src={room.images[0]}
          alt={"Room " + room.roomNumber}
          style={{
            width: "100%",
            height: "260px",
            objectFit: "cover",
            objectPosition: "center 70%",
            borderRadius: "8px",
            marginBottom: "10px",
          }}
        />
      )}
      <h3>
        Room {room.roomNumber} ({room.type})
      </h3>
      <p style={{ fontSize: "20px", fontWeight: "bold", color: "#4ade80" }}>
        ₹{room.pricePerNight}{" "}
        <span
          style={{ fontSize: "14px", fontWeight: "normal", color: "#9ca3af" }}>
          per night
        </span>
      </p>
      <p>
        Capacity: {room.capacity} {room.capacity === 1 ? "guest" : "guests"}
      </p>
      <p>{room.isAvailable ? "Available" : "Not available"}</p>
      {room.description && <p>{room.description}</p>}
      {bookedDates.length > 0 && (
        <div>
          <p>Booked dates:</p>
          {bookedDates.map((b, i) => (
            <p key={i} style={{ color: "#ff9999", margin: "2px 0" }}>
              {new Date(b.checkIn).toLocaleDateString("en-GB", {
                timeZone: "UTC",
              })}{" "}
              to{" "}
              {new Date(b.checkOut).toLocaleDateString("en-GB", {
                timeZone: "UTC",
              })}
            </p>
          ))}
        </div>
      )}

      {room.isAvailable && (
        <div className="book-area">
          <label>
            Check-in:{" "}
            <input
              className="room-input"
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </label>
          <br />
          <label>
            Check-out:{" "}
            <input
              className="room-input"
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </label>
          <br />
          <label>
            Guests:{" "}
            <input
              className="room-input"
              type="number"
              min="1"
              max={room.capacity}
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              style={{ width: 60 }}
            />
          </label>
          <br />
          <button
            className="book-btn"
            onClick={handleBook}
            style={{ marginTop: 8, padding: "6px 14px" }}>
            Book
          </button>
          {message && (
            <p style={{ color: isError ? "red" : "lightgreen" }}>{message}</p>
          )}
        </div>
      )}
      {isAdmin && (
        <button
          className="delete-btn"
          onClick={handleDelete}
          style={{ marginTop: 8, padding: "6px 14px", background: "#a33" }}>
          Delete
        </button>
      )}
      {isAdmin && (
        <button
          className="edit-btn"
          onClick={() => setEditing(!editing)}
          style={{ marginTop: 8, marginLeft: 8, padding: "6px 14px" }}>
          {editing ? "Cancel" : "Edit"}
        </button>
      )}
      {isAdmin && editing && (
        <div style={{ marginTop: 10 }}>
          <label>
            Price:{" "}
            <input
              type="number"
              min="0"
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              style={{ width: 80 }}
            />
          </label>
          <br />
          <label>
            Capacity:{" "}
            <input
              type="number"
              min="1"
              value={editCapacity}
              onChange={(e) => setEditCapacity(e.target.value)}
              style={{ width: 60 }}
            />
          </label>
          <br />
          <label>
            Description:{" "}
            <input
              type="text"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
            />
          </label>
          <br />
          <label>
            <input
              type="checkbox"
              checked={editAvailable}
              onChange={(e) => setEditAvailable(e.target.checked)}
            />{" "}
            Available
          </label>
          <br />
          <button
            onClick={handleSave}
            style={{ marginTop: 8, padding: "6px 14px" }}>
            Save
          </button>
        </div>
      )}
    </div>
  );
}

function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    const loadRooms = async () => {
      try {
        const res = await api.get("/rooms");
        setRooms(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load rooms");
      }
    };

    loadRooms();
  }, []);

  const filteredRooms = rooms.filter((room) => {
    const typeOk = typeFilter === "All" || room.type === typeFilter;
    const priceOk = maxPrice === "" || room.pricePerNight <= Number(maxPrice);
    return typeOk && priceOk;
  });
  return (
    <div className="page">
      <div
        style={{
          padding: "24px",
          borderRadius: "12px",
          marginBottom: "20px",
          background: "linear-gradient(135deg, #1e3a5f, #0f172a)",
          border: "1px solid #2a3a55",
        }}>
        <h2 style={{ margin: 0 }}>Welcome to Hotel Management 🏨</h2>
        <p style={{ margin: "6px 0 0", color: "#9ca3af" }}>
          Find your room, check booked dates and book your stay.
        </p>
      </div>
      <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            fontSize: "15px",
          }}>
          <option value="All">All types</option>
          <option value="Single">Single</option>
          <option value="Double">Double</option>
          <option value="Suite">Suite</option>
        </select>

        <input
          type="number"
          min="0"
          placeholder="Max price per night"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            fontSize: "15px",
          }}
        />
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {filteredRooms.length === 0 && !error && <p>No rooms found.</p>}

      <div className="rooms-grid">
        {filteredRooms.map((room) => (
          <RoomCard key={room._id} room={room} />
        ))}
      </div>
    </div>
  );
}

export default Rooms;
