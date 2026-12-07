/** @format */

// Old bookings have no code yet, so we build a short one from the booking id.
export function getBookingCode(booking) {
  if (booking?.bookingCode) return booking.bookingCode;
  return (
    "HMS-" +
    String(booking?._id || "")
      .slice(-6)
      .toUpperCase()
  );
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
