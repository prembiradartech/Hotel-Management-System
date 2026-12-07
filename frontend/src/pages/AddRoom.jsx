/** @format */

import { useState } from "react";
import api from "../api";
import { Navigate } from "react-router-dom";

function AddRoom() {
  const [roomNumber, setRoomNumber] = useState("");
  const [type, setType] = useState("Single");
  const [pricePerNight, setPricePerNight] = useState("");
  const [capacity, setCapacity] = useState(1);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (user?.role !== "admin") {
    return <Navigate to="/rooms" />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await api.post("/rooms", {
        roomNumber,
        type,
        pricePerNight: Number(pricePerNight),
        capacity: Number(capacity),
        description,
        images: imageUrl ? [imageUrl] : [],
      });

      setIsError(false);
      setMessage("Room added!");
      setRoomNumber("");
      setPricePerNight("");
      setCapacity(1);
      setDescription("");
      setImageUrl("");
    } catch (err) {
      setIsError(true);
      setMessage(err.response?.data?.message || "Could not add room");
    }
  };

  const inputStyle = {
    display: "block",
    width: "100%",
    marginBottom: 10,
    padding: 8,
    boxSizing: "border-box",
  };

  return (
    <div className="page">
      <h2>Add Room</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Room number"
          value={roomNumber}
          onChange={(e) => setRoomNumber(e.target.value)}
          style={inputStyle}
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          style={inputStyle}>
          <option value="Single">Single</option>
          <option value="Double">Double</option>
          <option value="Suite">Suite</option>
        </select>

        <input
          type="number"
          min="0"
          placeholder="Price per night"
          value={pricePerNight}
          onChange={(e) => setPricePerNight(e.target.value)}
          style={inputStyle}
        />

        <input
          type="number"
          min="1"
          placeholder="Capacity (guests)"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          style={inputStyle}
        />

        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={inputStyle}
        />

        <input
          type="text"
          placeholder="Image link (optional)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          style={inputStyle}
        />

        <button type="submit" style={{ padding: "8px 16px" }}>
          Add room
        </button>
      </form>

      {message && (
        <p style={{ color: isError ? "red" : "lightgreen" }}>{message}</p>
      )}
    </div>
  );
}

export default AddRoom;
