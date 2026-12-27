/*
  App.jsx — Root Application Component
  Controls state-based page navigation (without React Router), user authentication state,
  protected route guards, and global success/error/info alerts.
*/
import React, { useEffect, useState } from 'react';
import Alert from './components/Alert';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import DogDetailsPage from './pages/DogDetailsPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import PetsPage from './pages/PetsPage';
import RegisterPage from './pages/RegisterPage';
import { getFromStorage, removeFromStorage, STORAGE_KEYS } from './utils/storage';

// Pages that require a logged-in user before they can be opened
const PROTECTED_PAGES = ['dashboard', 'pets', 'dog-details'];

function App() {
  // Stores the active page name ('home', 'register', 'login', 'dashboard', 'pets', 'dog-details')
  const [currentPage, setCurrentPage] = useState('home');

  // Stores the ID of the dog selected when clicking "View Details"
  const [selectedPetId, setSelectedPetId] = useState(null);

  // Lazy initializer reads currentUser from localStorage once on startup so login survives page refresh
  const [currentUser, setCurrentUser] = useState(() =>
    getFromStorage(STORAGE_KEYS.CURRENT_USER, null)
  );

  // Stores the active banner alert object { type, message, id } or null when hidden
  const [alert, setAlert] = useState(null);

  // useEffect runs whenever `alert` changes to automatically hide the banner after 4.5 seconds
  useEffect(() => {
    if (!alert) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setAlert(null);
    }, 4500);

    // Cleanup cancels the previous timer if a new alert appears before 4.5s finishes
    return () => clearTimeout(timer);
  }, [alert]);

  // Helper passed to child pages so any page can show a feedback message at the top
  const showAlert = (type, message) => {
    setAlert({ type, message, id: Date.now() });
  };

  // State-based navigation handler with route protection
  const navigateTo = (targetPage) => {
    // Block access to protected pages if no user is logged in and redirect to Login
    if (PROTECTED_PAGES.includes(targetPage) && !currentUser) {
      setCurrentPage('login');
      showAlert('error', 'Please sign in first to access that page.');
      return;
    }

    // Prevent already logged-in users from going back to Login or Register
    if ((targetPage === 'login' || targetPage === 'register') && currentUser) {
      setCurrentPage('dashboard');
      showAlert('info', 'You are already signed in.');
      return;
    }

    setCurrentPage(targetPage);
  };

  // Opens the Dog Details page for a specific dog ID (requires login)
  const handleViewDogDetails = (petId) => {
    if (!currentUser) {
      setCurrentPage('login');
      showAlert('error', 'Please sign in first to view dog details and book a visit.');
      return;
    }
    setSelectedPetId(petId);
    setCurrentPage('dog-details');
  };

  // Called by LoginPage when credentials match a stored user
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setCurrentPage('dashboard');
    showAlert('success', `Welcome back, ${user.fullName}!`);
  };

  // Clears currentUser from localStorage and React state, then redirects to Login
  const handleLogout = () => {
    removeFromStorage(STORAGE_KEYS.CURRENT_USER);
    setCurrentUser(null);
    setSelectedPetId(null);
    setCurrentPage('login');
    showAlert('success', 'You have been logged out safely.');
  };

  // Chooses which page component to render based on currentPage state
  const renderPage = () => {
    // Extra fallback guard in case a protected page is active without a user
    if (PROTECTED_PAGES.includes(currentPage) && !currentUser) {
      return (
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          onNavigate={navigateTo}
          onShowAlert={showAlert}
        />
      );
    }

    switch (currentPage) {
      case 'home':
        return <HomePage currentUser={currentUser} onNavigate={navigateTo} />;
      case 'register':
        return <RegisterPage onNavigate={navigateTo} onShowAlert={showAlert} />;
      case 'login':
        return (
          <LoginPage
            onLoginSuccess={handleLoginSuccess}
            onNavigate={navigateTo}
            onShowAlert={showAlert}
          />
        );
      case 'dashboard':
        return (
          <DashboardPage
            currentUser={currentUser}
            onNavigate={navigateTo}
            onViewDogDetails={handleViewDogDetails}
            onLogout={handleLogout}
            onShowAlert={showAlert}
          />
        );
      case 'pets':
        return (
          <PetsPage
            currentUser={currentUser}
            onViewDogDetails={handleViewDogDetails}
            onShowAlert={showAlert}
          />
        );
      case 'dog-details':
        return (
          <DogDetailsPage
            petId={selectedPetId}
            currentUser={currentUser}
            onBack={() => navigateTo('pets')}
            onShowAlert={showAlert}
          />
        );
      default:
        return <HomePage currentUser={currentUser} onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="app-shell">
      {/* Keep 'Pets' highlighted in Navbar even when viewing an individual Dog Details page */}
      <Navbar
        currentPage={currentPage === 'dog-details' ? 'pets' : currentPage}
        currentUser={currentUser}
        onNavigate={navigateTo}
        onLogout={handleLogout}
      />

      <main className="main-container">
        <Alert alert={alert} onClose={() => setAlert(null)} />
        {renderPage()}
      </main>

      <footer className="app-footer">
        <p>PawConnect • Adopt, Care &amp; Reunite Every Paw</p>
      </footer>
    </div>
  );
}

export default App;
