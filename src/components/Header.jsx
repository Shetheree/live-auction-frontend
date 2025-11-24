import React from "react";
import './Header.css';

function Header({ currentUser, onLogout, onDashboardClick }) {
  return (
    <header className="header">
      <h1>🔨 Live Auction</h1>
      {currentUser && (
        <div className="header-user">
          <button onClick={onDashboardClick} className="dashboard-button">
            📊 Dashboard
          </button>
          <span>Welcome, <strong>{currentUser.username}</strong></span>
          <button onClick={onLogout} className="logout-button">Logout</button>
        </div>
      )}
    </header>
  );
}

export default Header;
