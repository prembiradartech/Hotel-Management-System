/** @format */

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <h3>🏨 Hotel Management</h3>
          <p>
            Thank you for choosing us. It is our pleasure to host you, and we
            hope every stay feels like home. ✨
          </p>
        </div>

        <div className="footer-links">
          <h4>Quick links</h4>
          <a href="/rooms">Rooms</a>
          <a href="/my-bookings">My Bookings</a>
        </div>

        <div className="footer-contact">
          <h4>Contact</h4>
          <p>📧 premubiradar2006@gmail.com</p>
          <p>📍 pune, Maharashtra, India</p>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {year} Hotel Management. All rights reserved.</span>
        <span>Made with ❤️ for happy guests</span>
      </div>
    </footer>
  );
}
