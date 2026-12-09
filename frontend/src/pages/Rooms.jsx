/** @format */

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api";
import { useToast } from "../Toast";
import { getBookingCode, copyText } from "../bookingCode";
import { createPortal } from "react-dom";

const DAY = 1000 * 60 * 60 * 24;

function SkeletonCard() {
  return (
    <div className="card">
      <div className="skeleton" style={{ height: 260, marginBottom: 12 }} />
      <div className="skeleton skeleton-line" style={{ width: "60%" }} />
      <div className="skeleton skeleton-line" style={{ width: "35%" }} />
      <div className="skeleton skeleton-line" style={{ width: "80%" }} />
    </div>
  );
}

function RoomCard({ room, index, isFav, onToggleFav, searchedRange, booked }) {
  const { showToast } = useToast();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [booking, setBooking] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [imgIndex, setImgIndex] = useState(0);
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
  const [showDetails, setShowDetails] = useState(false);
  useEffect(() => {
    if (searchedRange) {
      setCheckIn(searchedRange.checkIn);
      setCheckOut(searchedRange.checkOut);
    } else {
      setCheckIn("");
      setCheckOut("");
    }
  }, [searchedRange]);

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

  const images = room.images || [];
  const todayStr = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

  const nights =
    checkIn && checkOut ?
      Math.ceil((new Date(checkOut) - new Date(checkIn)) / DAY)
    : 0;
  const total = nights > 0 ? nights * room.pricePerNight : 0;

  const handleBook = async () => {
    setMessage("");
    if (!checkIn || !checkOut) {
      setIsError(true);
      setMessage("Choose check-in and check-out dates");
      return;
    }
    if (nights <= 0) {
      setIsError(true);
      setMessage("Check-out must be after check-in");
      return;
    }
    setBooking(true);
    try {
      const res = await api.post("/bookings", {
        room: room._id,
        checkIn,
        checkOut,
        guests: Number(guests),
      });
      setConfirmation(res.data);
      setBookedDates((prev) => [
        ...prev,
        { checkIn: res.data.checkIn, checkOut: res.data.checkOut },
      ]);
      setCheckIn("");
      setCheckOut("");
      setIsError(false);
      showToast("Booking confirmed ✅");
    } catch (err) {
      const msg = err.response?.data?.message || "Booking failed";
      setIsError(true);
      setMessage(msg);
      showToast(msg, "error");
    } finally {
      setBooking(false);
    }
  };

  const handleCopy = async () => {
    const ok = await copyText(getBookingCode(confirmation));
    showToast(
      ok ? "Booking code copied" : "Could not copy the code",
      ok ? "success" : "error",
    );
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
    <motion.div
      className="card card-motion"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: Math.min(index, 5) * 0.06 }}
      whileHover={{ y: -4 }}>
      {images.length > 0 && (
        <div className="image-wrap">
          <img src={images[imgIndex]} alt={"Room " + room.roomNumber} />
          <button
            className="fav-btn"
            onClick={() => onToggleFav(room._id)}
            aria-label={isFav ? "Remove from favorites" : "Add to favorites"}>
            {isFav ? "❤️" : "🤍"}
          </button>
          {images.length > 1 && (
            <>
              <button
                className="gallery-arrow left"
                aria-label="Previous photo"
                onClick={() =>
                  setImgIndex((imgIndex - 1 + images.length) % images.length)
                }>
                ‹
              </button>
              <button
                className="gallery-arrow right"
                aria-label="Next photo"
                onClick={() => setImgIndex((imgIndex + 1) % images.length)}>
                ›
              </button>
              <div className="gallery-dots">
                {images.map((_, i) => (
                  <span key={i} className={i === imgIndex ? "active" : ""} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
      <h3>
        Room {room.roomNumber} ({room.type})
      </h3>
      <p className="price-text">
        ₹{room.pricePerNight} <small>per night</small>
      </p>
      <button
        type="button"
        className="details-btn"
        onClick={() => setShowDetails(true)}>
        View details
      </button>
      {showDetails &&
        createPortal(
          <div
            className="details-overlay"
            onClick={() => setShowDetails(false)}>
            <div className="details-modal" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="details-close"
                onClick={() => setShowDetails(false)}
                aria-label="Close">
                ✕
              </button>

              {images.length > 0 && (
                <div className="details-gallery">
                  <img src={images[imgIndex]} alt={"Room " + room.roomNumber} />
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="details-arrow left"
                        onClick={() =>
                          setImgIndex(
                            (imgIndex - 1 + images.length) % images.length,
                          )
                        }>
                        ‹
                      </button>
                      <button
                        type="button"
                        className="details-arrow right"
                        onClick={() =>
                          setImgIndex((imgIndex + 1) % images.length)
                        }>
                        ›
                      </button>
                    </>
                  )}
                </div>
              )}

              <div className="details-body">
                <h2>
                  Room {room.roomNumber} ({room.type})
                </h2>
                <p className="details-price">
                  ₹{room.pricePerNight} <small>per night</small>
                </p>
                <p>
                  Capacity: {room.capacity}{" "}
                  {room.capacity === 1 ? "guest" : "guests"}
                  {" · "}
                  {room.isAvailable ? "Available" : "Not available"}
                </p>
                {room.description && <p>{room.description}</p>}

                <h4>Amenities</h4>
                <ul className="details-amenities">
                  <li>📶 Free Wi-Fi</li>
                  <li>❄️ Air conditioning</li>
                  <li>📺 Smart TV</li>
                  <li>🛎️ Room service</li>
                  <li>🍳 Breakfast included</li>
                </ul>

                <button
                  type="button"
                  className="book-btn"
                  onClick={() => setShowDetails(false)}>
                  Book now
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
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
              min={todayStr}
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
              min={checkIn || todayStr}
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
          {nights > 0 && (
            <motion.div
              className="price-box"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}>
              <div>
                ₹{room.pricePerNight} × {nights}{" "}
                {nights === 1 ? "night" : "nights"}
              </div>
              <div className="total">Total: ₹{total}</div>
            </motion.div>
          )}
          {booked && (
            <p style={{ color: "#ff6b6b", fontWeight: 600, margin: "0 0 8px" }}>
              Booked for these dates
            </p>
          )}
          <button
            className="book-btn"
            onClick={handleBook}
            disabled={booking || booked}
            style={{ marginTop: 8, padding: "6px 14px" }}>
            {booking ? "Booking..." : "Book"}
          </button>
          {message && (
            <p style={{ color: isError ? "red" : "lightgreen" }}>{message}</p>
          )}
          {confirmation && (
            <motion.div
              className="code-box"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}>
              <div>Booking confirmed. Your booking code:</div>
              <div className="code">{getBookingCode(confirmation)}</div>
              <button className="copy-btn" onClick={handleCopy}>
                Copy code
              </button>
              <Link to="/my-bookings">View my bookings</Link>
            </motion.div>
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
    </motion.div>
  );
}

function Rooms() {
  const [bookedIds, setBookedIds] = useState([]);
  const [searchedRange, setSearchedRange] = useState(null);
  const [sortBy, setSortBy] = useState("");
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [maxPrice, setMaxPrice] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [dateError, setDateError] = useState("");
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("favorites") || "[]");
    } catch {
      return [];
    }
  });

  const loadRooms = async (dates) => {
    setLoading(true);
    setError("");
    try {
      const params =
        dates ? { checkIn: dates.checkIn, checkOut: dates.checkOut } : {};
      const res = await api.get("/rooms", { params });
      setRooms(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load rooms");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleSearch = () => {
    if (!checkIn || !checkOut) {
      setDateError("Please choose both dates");
      return;
    }
    if (checkOut <= checkIn) {
      setDateError("Check-out must be after check-in");
      return;
    }
    setDateError("");
    loadRooms({ checkIn, checkOut });
    setSearchedRange({ checkIn, checkOut });
  };

  const clearSearch = () => {
    setCheckIn("");
    setCheckOut("");
    setDateError("");
    setSearchedRange(null);
    loadRooms();
  };

  const toggleFav = (id) => {
    const next =
      favorites.includes(id) ?
        favorites.filter((x) => x !== id)
      : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem("favorites", JSON.stringify(next));
    } catch {
      // storage can be blocked; favorites still work for this visit
    }
  };

  const filteredRooms = rooms
    .filter((room) => {
      const typeOk = typeFilter === "All" || room.type === typeFilter;
      const priceOk = maxPrice === "" || room.pricePerNight <= Number(maxPrice);
      const favOk = !favoritesOnly || favorites.includes(room._id);
      return typeOk && priceOk && favOk;
    })
    .sort((a, b) =>
      sortBy === "low" ? a.pricePerNight - b.pricePerNight
      : sortBy === "high" ? b.pricePerNight - a.pricePerNight
      : 0,
    );

  const scrollToRooms = () => {
    document
      .getElementById("rooms-list")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="page">
      <div className="hero">
        <h2>Welcome to Hotel Management 🏨</h2>
        <p>
          Pick your room, check the booked dates, see the full price before you
          book, and get a booking code right away.
        </p>
        <button className="hero-btn" onClick={scrollToRooms}>
          Book your stay
        </button>
      </div>

      <div className="filter-bar" id="rooms-list">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}>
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
        />

        <label>
          <input
            type="checkbox"
            checked={favoritesOnly}
            onChange={(e) => setFavoritesOnly(e.target.checked)}
          />{" "}
          Favorites only
        </label>
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-end",
          gap: "16px",
          margin: "24px 0",
        }}>
        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            fontSize: "0.85rem",
            fontWeight: 600,
          }}>
          <span>Check-in</span>
          <input
            type="date"
            min={new Date().toLocaleDateString("en-CA")}
            value={checkIn}
            onChange={(e) => {
              setCheckIn(e.target.value);
              if (checkOut && e.target.value > checkOut) setCheckOut("");
            }}
            style={{
              colorScheme: "dark",
              padding: "11px 14px",
              minWidth: "170px",
              borderRadius: "12px",
              border: "1px solid rgba(139, 124, 255, 0.55)",
              background: "rgba(30, 41, 90, 0.55)",
              color: "inherit",
              font: "inherit",
            }}
          />
        </label>
        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            fontSize: "0.85rem",
            fontWeight: 600,
          }}>
          <span>Check-out</span>
          <input
            type="date"
            min={checkIn || new Date().toLocaleDateString("en-CA")}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            style={{
              colorScheme: "dark",
              padding: "11px 14px",
              minWidth: "170px",
              borderRadius: "12px",
              border: "1px solid rgba(139, 124, 255, 0.55)",
              background: "rgba(30, 41, 90, 0.55)",
              color: "inherit",
              font: "inherit",
            }}
          />
        </label>
        <button
          type="button"
          onClick={handleSearch}
          style={{
            height: "44px",
            boxSizing: "border-box",
            padding: "0 28px",
            borderRadius: "999px",
            border: "none",
            background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
            color: "#fff",
            font: "inherit",
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: "0 6px 18px rgba(139, 92, 246, 0.45)",
          }}>
          Search
        </button>
        <button
          type="button"
          onClick={clearSearch}
          style={{
            height: "44px",
            boxSizing: "border-box",
            padding: "0 28px",
            borderRadius: "999px",
            border: "1px solid rgba(139, 124, 255, 0.8)",
            background: "transparent",
            color: "inherit",
            font: "inherit",
            fontWeight: 600,
            cursor: "pointer",
          }}>
          Clear
        </button>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{
            colorScheme: "dark",
            height: "44px",
            boxSizing: "border-box",
            padding: "0 18px",
            borderRadius: "999px",
            border: "1px solid rgba(139, 124, 255, 0.8)",
            background: "rgba(30, 41, 90, 0.55)",
            color: "inherit",
            font: "inherit",
            fontWeight: 600,
            cursor: "pointer",
            margin: 0,
          }}>
          <option value="">Sort by price</option>
          <option value="low">Low to high</option>
          <option value="high">High to low</option>
        </select>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {dateError && <p style={{ color: "red" }}>{dateError}</p>}
      {searchedRange && (
        <p style={{ fontWeight: 600, margin: "0 0 16px" }}>
          {filteredRooms.filter((r) => !bookedIds.includes(r._id)).length} room
          {(
            filteredRooms.filter((r) => !bookedIds.includes(r._id)).length === 1
          ) ?
            ""
          : "s"}{" "}
          available for{" "}
          {new Date(searchedRange.checkIn).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          })}{" "}
          to{" "}
          {new Date(searchedRange.checkOut).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          })}
        </p>
      )}

      {loading && (
        <>
          <p className="slow-note">
            Loading rooms. The first visit can take up to a minute.
          </p>
          <div className="rooms-grid">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </>
      )}

      {!loading && filteredRooms.length === 0 && !error && (
        <p>
          {favoritesOnly ?
            "No favorite rooms yet. Tap the heart on a room photo."
          : "No rooms found."}
        </p>
      )}

      <div className="rooms-grid">
        {filteredRooms.map((room, i) => (
          <RoomCard
            key={room._id}
            room={room}
            index={i}
            isFav={favorites.includes(room._id)}
            onToggleFav={toggleFav}
            searchedRange={searchedRange}
            booked={bookedIds.includes(room._id)}
          />
        ))}
      </div>
    </div>
  );
}

export default Rooms;
