/*
  Navbar.jsx — Top Navigation Bar Component
  Displays the PawConnect brand, page links, and either Login/Register buttons
  (when logged out) or the user's avatar chip + Logout button (when logged in).
*/
import React, { useState } from 'react';
import PawIcon from './PawIcon';

function Navbar({ currentPage, currentUser, onNavigate, onLogout }) {
  // Tracks whether the mobile hamburger menu is expanded or collapsed
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu after selecting any navigation link
  const handleNav = (page) => {
    setMenuOpen(false);
    onNavigate(page);
  };

  const handleLogoutClick = () => {
    setMenuOpen(false);
    onLogout();
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <button
          type="button"
          className="navbar-brand"
          onClick={() => handleNav('home')}
        >
          <span className="brand-badge">
            <PawIcon size={20} />
          </span>
          <span className="brand-text-group">
            <span className="brand-title">PawConnect</span>
            <span className="brand-tagline">Adopt &amp; Reunite</span>
          </span>
        </button>

        {/* Hamburger button shown only on smaller screens via CSS media queries */}
        <button
          type="button"
          className="navbar-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          <span className="toggle-bar" />
          <span className="toggle-bar" />
          <span className="toggle-bar" />
        </button>

        <nav className={`navbar-menu ${menuOpen ? 'open' : ''}`}>
          <div className="nav-links">
            <button
              type="button"
              className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
              onClick={() => handleNav('home')}
            >
              Home
            </button>
            <button
              type="button"
              className={`nav-link ${currentPage === 'dashboard' ? 'active' : ''}`}
              onClick={() => handleNav('dashboard')}
            >
              Dashboard
            </button>
            <button
              type="button"
              className={`nav-link ${currentPage === 'pets' ? 'active' : ''}`}
              onClick={() => handleNav('pets')}
            >
              Pets
            </button>
          </div>

          <div className="nav-actions">
            {/* Conditional rendering: show user profile + Logout if logged in, else Login + Register */}
            {currentUser ? (
              <div className="nav-user-group">
                <button
                  type="button"
                  className="nav-user-chip"
                  onClick={() => handleNav('dashboard')}
                  title="View Profile Dashboard"
                >
                  {currentUser.profileImage ? (
                    <img
                      src={currentUser.profileImage}
                      alt={currentUser.fullName}
                      className="nav-avatar"
                    />
                  ) : (
                    <span className="nav-avatar-fallback">
                      {currentUser.fullName.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="nav-user-name">{currentUser.fullName}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-nav-logout"
                  onClick={handleLogoutClick}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="nav-auth-buttons">
                <button
                  type="button"
                  className={`nav-link ${currentPage === 'login' ? 'active' : ''}`}
                  onClick={() => handleNav('login')}
                >
                  Login
                </button>
                <button
                  type="button"
                  className={`btn btn-nav-register ${currentPage === 'register' ? 'active' : ''}`}
                  onClick={() => handleNav('register')}
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
