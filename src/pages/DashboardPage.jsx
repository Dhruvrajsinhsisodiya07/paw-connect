/*
  DashboardPage.jsx — Protected User Profile & Visit Management Page
  Displays the logged-in user's Base64 profile photo, account statistics,
  "My Visit Bookings" (with status filters and cancel option), and
  "Incoming Visit Requests" where dog owners can Approve, Reject, or Complete visits.
*/
import React, { useState } from 'react';
import PawIcon from '../components/PawIcon';
import { isPetOwner, normalizePet } from '../utils/petHelpers';
import { getFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';

const BOOKING_TABS = [
  { key: 'all', label: 'All Bookings' },
  { key: 'upcoming', label: 'Upcoming Visits' },
  { key: 'pending', label: 'Pending Requests' },
  { key: 'completed', label: 'Completed Visits' },
  { key: 'cancelled', label: 'Cancelled Bookings' },
];

// Maps each booking status string to its matching CSS badge class
function getBookingStatusClass(status) {
  switch (status) {
    case 'Approved':
      return 'booking-badge-approved';
    case 'Completed':
      return 'booking-badge-completed';
    case 'Rejected':
      return 'booking-badge-rejected';
    case 'Cancelled':
      return 'booking-badge-cancelled';
    default:
      return 'booking-badge-pending';
  }
}

function DashboardPage({
  currentUser,
  onNavigate,
  onViewDogDetails,
  onLogout,
  onShowAlert,
}) {
  // Load pets and bookings from localStorage once when Dashboard mounts
  const [pets, setPets] = useState(() =>
    getFromStorage(STORAGE_KEYS.PETS, []).map(normalizePet)
  );
  const [bookings, setBookings] = useState(() =>
    getFromStorage(STORAGE_KEYS.BOOKINGS, [])
  );
  // Tracks which booking filter tab is currently selected
  const [activeBookingTab, setActiveBookingTab] = useState('all');
  // Stores the booking awaiting confirmation before cancelling
  const [bookingToCancel, setBookingToCancel] = useState(null);

  const usersCount = getFromStorage(STORAGE_KEYS.USERS, []).length;
  const adoptionCount = pets.filter((p) => p.category !== 'lost').length;
  const lostCount = pets.filter((p) => p.category === 'lost').length;

  const joinedDate = currentUser.createdAt
    ? new Date(currentUser.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Today';

  // Convert pets array into an ID-indexed object for fast lookup when rendering booking cards
  const petLookup = pets.reduce((acc, pet) => {
    acc[pet.id] = pet;
    return acc;
  }, {});

  // Filter bookings created by the currently logged-in user
  const myBookings = bookings.filter((booking) => booking.userId === currentUser.id);
  const upcomingVisits = myBookings.filter((b) => b.status === 'Approved');
  const pendingRequests = myBookings.filter((b) => b.status === 'Pending');
  const completedVisits = myBookings.filter((b) => b.status === 'Completed');
  const cancelledBookings = myBookings.filter((b) => b.status === 'Cancelled');

  // Returns the matching list of user bookings based on activeBookingTab
  const getFilteredMyBookings = () => {
    switch (activeBookingTab) {
      case 'upcoming':
        return upcomingVisits;
      case 'pending':
        return pendingRequests;
      case 'completed':
        return completedVisits;
      case 'cancelled':
        return cancelledBookings;
      default:
        return myBookings;
    }
  };

  // Find dogs posted by this user and incoming visit requests belonging to those dogs
  const myPostedDogs = pets.filter((pet) => isPetOwner(pet, currentUser));
  const incomingRequests = bookings.filter((booking) => {
    const dog = petLookup[booking.dogId];
    return dog && isPetOwner(dog, currentUser);
  });

  // Saves updated bookings array to localStorage, updates React state, and shows an alert
  const persistBookingsAndNotify = (nextBookings, message) => {
    if (saveToStorage(STORAGE_KEYS.BOOKINGS, nextBookings)) {
      setBookings(nextBookings);
      onShowAlert('success', message);
      return true;
    }
    onShowAlert('error', 'Failed to update bookings in localStorage.');
    return false;
  };

  // Marks a Pending booking as Cancelled after user confirms in the modal
  const handleConfirmCancelBooking = () => {
    if (!bookingToCancel) {
      return;
    }
    const nextBookings = bookings.map((item) =>
      item.id === bookingToCancel.id ? { ...item, status: 'Cancelled' } : item
    );
    if (
      persistBookingsAndNotify(
        nextBookings,
        `Cancelled visit request for ${bookingToCancel.dogName}.`
      )
    ) {
      setBookingToCancel(null);
    }
  };

  // Allows only the dog's listing owner to Approve, Reject, or Complete an incoming visit
  const handleOwnerDecision = (booking, nextStatus) => {
    const dog = petLookup[booking.dogId];
    if (!dog || !isPetOwner(dog, currentUser)) {
      onShowAlert('error', 'Only the listing owner can manage this booking.');
      return;
    }

    const nextBookings = bookings.map((item) =>
      item.id === booking.id ? { ...item, status: nextStatus } : item
    );

    if (!saveToStorage(STORAGE_KEYS.BOOKINGS, nextBookings)) {
      onShowAlert('error', 'Could not update booking status.');
      return;
    }
    setBookings(nextBookings);

    // When an owner approves a visit, update the dog's status to "Visit Scheduled"
    if (nextStatus === 'Approved' && dog.adoptionStatus === 'Available for Adoption') {
      const nextPets = pets.map((p) =>
        p.id === dog.id ? { ...p, adoptionStatus: 'Visit Scheduled' } : p
      );
      if (saveToStorage(STORAGE_KEYS.PETS, nextPets)) {
        setPets(nextPets);
      }
    }

    onShowAlert(
      'success',
      `Visit request from ${booking.userName} marked as ${nextStatus}.`
    );
  };

  const filteredMyBookings = getFilteredMyBookings();

  const tabCounts = {
    all: myBookings.length,
    upcoming: upcomingVisits.length,
    pending: pendingRequests.length,
    completed: completedVisits.length,
    cancelled: cancelledBookings.length,
  };

  return (
    <section className="page dashboard-page">
      <div className="dashboard-banner">
        <div className="profile-hero">
          <div className="profile-avatar-ring">
            {/* Render the user's Base64 profile photo uploaded during registration */}
            {currentUser.profileImage ? (
              <img
                src={currentUser.profileImage}
                alt={currentUser.fullName}
                className="profile-avatar-lg"
              />
            ) : (
              <div className="profile-avatar-fallback">
                {currentUser.fullName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="profile-details">
            <span className="status-badge">Verified Caregiver</span>
            <h1 className="dashboard-name">Hello, {currentUser.fullName}</h1>
            <p className="dashboard-meta">
              <span>{currentUser.email}</span>
              <span className="meta-dot">•</span>
              <span>+91 {currentUser.mobile}</span>
            </p>
          </div>
        </div>

        <div className="dashboard-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('pets')}
          >
            Browse &amp; Post Dogs
          </button>
          <button type="button" className="btn btn-danger-outline" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <article className="stat-card">
          <span className="stat-label">Total Pets Posted</span>
          <strong className="stat-value">{pets.length}</strong>
          <span className="stat-caption">
            {adoptionCount} for adoption • {lostCount} lost alerts
          </span>
        </article>

        <article className="stat-card">
          <span className="stat-label">Community Members</span>
          <strong className="stat-value teal">{usersCount}</strong>
          <span className="stat-caption">Registered caregivers on PawConnect</span>
        </article>

        <article className="stat-card">
          <span className="stat-label">Member Since</span>
          <strong className="stat-value stat-value-sm">{joinedDate}</strong>
          <span className="stat-caption">Session active in localStorage</span>
        </article>
      </div>

      <div className="profile-info-card dashboard-section">
        <h2 className="section-heading">Your Profile Details</h2>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Full Name</span>
            <span className="info-value">{currentUser.fullName}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Email Address</span>
            <span className="info-value">{currentUser.email}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Mobile Number</span>
            <span className="info-value">+91 {currentUser.mobile}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Profile Photo Storage</span>
            <span className="info-value">Base64 Encoded Image</span>
          </div>
        </div>
      </div>

      {/* My Visit Bookings Section */}
      <div className="dashboard-panel dashboard-section">
        <div className="panel-header-row">
          <div>
            <h2 className="section-heading">My Visit Bookings</h2>
            <p className="panel-subtitle">
              Track your upcoming dog visits, pending requests, completed meets, and
              cancelled bookings.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onNavigate('pets')}
          >
            Find a Dog to Visit
          </button>
        </div>

        <div className="booking-summary-strip">
          <div className="booking-mini-stat">
            <strong>{upcomingVisits.length}</strong>
            <span>Upcoming Visits</span>
          </div>
          <div className="booking-mini-stat">
            <strong>{pendingRequests.length}</strong>
            <span>Pending Requests</span>
          </div>
          <div className="booking-mini-stat">
            <strong>{completedVisits.length}</strong>
            <span>Completed Visits</span>
          </div>
          <div className="booking-mini-stat">
            <strong>{cancelledBookings.length}</strong>
            <span>Cancelled Bookings</span>
          </div>
        </div>

        <div className="filter-tabs dashboard-tabs" role="tablist">
          {BOOKING_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`filter-tab ${activeBookingTab === tab.key ? 'active' : ''}`}
              onClick={() => setActiveBookingTab(tab.key)}
            >
              {tab.label} ({tabCounts[tab.key]})
            </button>
          ))}
        </div>

        {filteredMyBookings.length === 0 ? (
          <div className="empty-substate">
            <PawIcon size={26} />
            <p>
              {myBookings.length === 0
                ? 'You have not requested any dog visits yet. Browse dogs to schedule your first meet!'
                : 'No bookings found in this category.'}
            </p>
          </div>
        ) : (
          <div className="bookings-list">
            {filteredMyBookings.map((booking) => {
              const dog = petLookup[booking.dogId];
              return (
                <article key={booking.id} className="booking-item-card">
                  <div className="booking-item-main">
                    {dog && dog.image ? (
                      <img
                        src={dog.image}
                        alt={booking.dogName}
                        className="booking-dog-thumb"
                      />
                    ) : (
                      <div className="booking-dog-thumb-fallback">
                        <PawIcon size={20} />
                      </div>
                    )}

                    <div className="booking-item-info">
                      <div className="booking-title-line">
                        <h3 className="booking-dog-title">{booking.dogName}</h3>
                        <span
                          className={`booking-status-badge ${getBookingStatusClass(
                            booking.status
                          )}`}
                        >
                          {booking.status}
                        </span>
                      </div>
                      <p className="booking-datetime">
                        Date: <strong>{booking.date}</strong> • Slot:{' '}
                        <strong>{booking.timeSlot}</strong>
                      </p>
                      {booking.message && (
                        <p className="booking-message-quote">
                          &ldquo;{booking.message}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="booking-item-actions">
                    {dog && (
                      <button
                        type="button"
                        className="btn btn-sm btn-teal-outline"
                        onClick={() => onViewDogDetails(dog.id)}
                      >
                        View Dog
                      </button>
                    )}
                    {/* Only Pending bookings can be cancelled by the requester */}
                    {booking.status === 'Pending' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-delete"
                        onClick={() => setBookingToCancel(booking)}
                      >
                        Cancel Request
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Incoming Visit Requests for Dogs Posted by Current User */}
      <div className="dashboard-panel dashboard-section">
        <div className="panel-header-row">
          <div>
            <h2 className="section-heading">
              Incoming Visit Requests ({incomingRequests.length})
            </h2>
            <p className="panel-subtitle">
              Manage visit requests from potential adopters for the dogs you posted (
              {myPostedDogs.length} posted).
            </p>
          </div>
        </div>

        {myPostedDogs.length === 0 ? (
          <div className="empty-substate">
            <PawIcon size={26} />
            <p>
              You haven&apos;t posted any dogs yet. Post a dog on the Pets page to
              receive visit requests here.
            </p>
          </div>
        ) : incomingRequests.length === 0 ? (
          <div className="empty-substate">
            <PawIcon size={26} />
            <p>No incoming visit requests for your posted dogs yet.</p>
          </div>
        ) : (
          <div className="bookings-list">
            {incomingRequests.map((booking) => {
              const dog = petLookup[booking.dogId];
              return (
                <article key={booking.id} className="booking-item-card owner-request-card">
                  <div className="booking-item-main">
                    {dog && dog.image ? (
                      <img
                        src={dog.image}
                        alt={booking.dogName}
                        className="booking-dog-thumb"
                      />
                    ) : (
                      <div className="booking-dog-thumb-fallback">
                        <PawIcon size={20} />
                      </div>
                    )}

                    <div className="booking-item-info">
                      <div className="booking-title-line">
                        <h3 className="booking-dog-title">
                          Visit for {booking.dogName}
                        </h3>
                        <span
                          className={`booking-status-badge ${getBookingStatusClass(
                            booking.status
                          )}`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      <p className="booking-adopter-line">
                        Adopter: <strong>{booking.userName}</strong> •{' '}
                        <span>{booking.userEmail}</span> •{' '}
                        <span>+91 {booking.userMobile}</span>
                      </p>

                      <p className="booking-datetime">
                        Requested: <strong>{booking.date}</strong> ({booking.timeSlot})
                      </p>

                      {booking.message && (
                        <p className="booking-message-quote">
                          &ldquo;{booking.message}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="booking-item-actions">
                    {/* Owners can Approve or Reject Pending requests */}
                    {booking.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm btn-approve"
                          onClick={() => handleOwnerDecision(booking, 'Approved')}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-delete"
                          onClick={() => handleOwnerDecision(booking, 'Rejected')}
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {/* Approved visits can be marked Completed once the meetup happens */}
                    {booking.status === 'Approved' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => handleOwnerDecision(booking, 'Completed')}
                      >
                        Mark Completed
                      </button>
                    )}
                    {dog && (
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary"
                        onClick={() => onViewDogDetails(dog.id)}
                      >
                        Dog Profile
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancel Pending Booking Confirmation Modal */}
      {bookingToCancel && (
        <div
          className="modal-backdrop"
          onClick={() => setBookingToCancel(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="modal-card modal-card-sm"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="confirm-body">
              <div className="confirm-icon" aria-hidden="true">
                !
              </div>
              <h2 className="modal-title">Cancel Visit Request?</h2>
              <p className="confirm-message">
                Are you sure you want to cancel your visit request for{' '}
                <strong>{bookingToCancel.dogName}</strong> on{' '}
                <strong>{bookingToCancel.date}</strong>?
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setBookingToCancel(null)}
              >
                Keep Request
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmCancelBooking}
              >
                Yes, Cancel Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default DashboardPage;
