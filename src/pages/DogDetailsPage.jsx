/*
  DogDetailsPage.jsx — Detailed Dog Profile & Visit Booking Page
  Displays all dog photos (with thumbnail switching), health, personality, rescue story,
  owner-only adoption status controls, and the "Book a Visit" workflow.
*/
import React, { useEffect, useState } from 'react';
import BookingModal from '../components/BookingModal';
import ConfirmModal from '../components/ConfirmModal';
import PawIcon from '../components/PawIcon';
import PetModal from '../components/PetModal';
import {
  ADOPTION_STATUSES,
  isPetOwner,
  normalizePet,
} from '../utils/petHelpers';
import { getFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';

function DogDetailsPage({ petId, currentUser, onBack, onShowAlert }) {
  const [pets, setPets] = useState(() => getFromStorage(STORAGE_KEYS.PETS, []));
  const [bookings, setBookings] = useState(() =>
    getFromStorage(STORAGE_KEYS.BOOKINGS, [])
  );
  // Tracks which photograph from the dog's gallery is currently shown in the main frame
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [pendingAdoptedStatus, setPendingAdoptedStatus] = useState(false);

  // Locate the selected dog by petId and normalize its fields
  const rawPet = pets.find((item) => item.id === petId);
  const pet = normalizePet(rawPet);

  // Reset the photo gallery to the first photo whenever a different dog is opened
  useEffect(() => {
    setActivePhotoIndex(0);
  }, [petId]);

  // Fallback view if the dog was deleted or cannot be found
  if (!pet) {
    return (
      <section className="page dog-details-page">
        <div className="empty-state-card">
          <div className="empty-paw-circle" aria-hidden="true">
            <PawIcon size={32} />
          </div>
          <h1 className="empty-title">Dog Listing Not Found</h1>
          <p className="empty-description">
            This listing may have been removed or is no longer available.
          </p>
          <button type="button" className="btn btn-primary" onClick={onBack}>
            Back to Dogs Directory
          </button>
        </div>
      </section>
    );
  }

  const owner = isPetOwner(pet, currentUser);
  const isAdopted = pet.adoptionStatus === 'Adopted';
  const gallery = pet.images && pet.images.length > 0 ? pet.images : [];
  const mainPhoto = gallery[activePhotoIndex] || pet.image;

  // Check if the logged-in user already has a Pending or Approved visit for this dog
  const activeUserBooking = bookings.find(
    (booking) =>
      booking.dogId === pet.id &&
      currentUser &&
      booking.userId === currentUser.id &&
      (booking.status === 'Pending' || booking.status === 'Approved')
  );

  // Updates specific fields (such as adoptionStatus) on this dog in localStorage ("pets")
  const updatePetRecord = (updatedFields, successMsg) => {
    const nextPets = pets.map((item) =>
      item.id === pet.id
        ? { ...item, ...updatedFields, updatedAt: new Date().toISOString() }
        : item
    );
    if (saveToStorage(STORAGE_KEYS.PETS, nextPets)) {
      setPets(nextPets);
      onShowAlert('success', successMsg);
    } else {
      onShowAlert('error', 'Failed to update listing in localStorage.');
    }
  };

  // Ask for confirmation before marking a dog as Adopted because it closes new bookings
  const handleStatusChange = (event) => {
    const nextStatus = event.target.value;
    if (nextStatus === 'Adopted') {
      setPendingAdoptedStatus(true);
      return;
    }
    updatePetRecord(
      { adoptionStatus: nextStatus },
      `${pet.name}'s status updated to "${nextStatus}".`
    );
  };

  const confirmMarkAdopted = () => {
    setPendingAdoptedStatus(false);
    updatePetRecord(
      { adoptionStatus: 'Adopted' },
      `Wonderful news! ${pet.name} has been marked as Adopted.`
    );
  };

  const handleEditSave = (petData) => {
    const nextPets = pets.map((item) =>
      item.id === pet.id
        ? {
            ...item,
            ...petData,
            ownerId: item.ownerId || (currentUser ? currentUser.id : null),
            ownerName: item.ownerName || (currentUser ? currentUser.fullName : ''),
            updatedAt: new Date().toISOString(),
          }
        : item
    );
    if (saveToStorage(STORAGE_KEYS.PETS, nextPets)) {
      setPets(nextPets);
      setIsEditModalOpen(false);
      onShowAlert('success', `Updated "${petData.name}" details successfully.`);
    } else {
      onShowAlert('error', 'Storage limit reached. Try smaller photos.');
    }
  };

  const handleDeletePet = () => {
    const remaining = pets.filter((item) => item.id !== pet.id);
    if (saveToStorage(STORAGE_KEYS.PETS, remaining)) {
      setShowDeleteConfirm(false);
      onShowAlert('success', `Removed "${pet.name}" from PawConnect.`);
      onBack();
    }
  };

  // Creates a new Pending booking object and persists it in localStorage ("bookings")
  const handleCreateBooking = (bookingInput) => {
    const newBooking = {
      id: `bk_${Date.now()}`,
      dogId: pet.id,
      dogName: pet.name,
      ownerId: pet.ownerId || null,
      userId: currentUser.id,
      userName: currentUser.fullName,
      userEmail: currentUser.email,
      userMobile: currentUser.mobile,
      date: bookingInput.date,
      timeSlot: bookingInput.timeSlot,
      message: bookingInput.message,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    const nextBookings = [newBooking, ...bookings];
    if (saveToStorage(STORAGE_KEYS.BOOKINGS, nextBookings)) {
      setBookings(nextBookings);
      setIsBookingModalOpen(false);
      onShowAlert(
        'success',
        pet.isDemo
          ? `Demo visit request recorded locally for ${pet.name} on ${bookingInput.date} (${bookingInput.timeSlot}).`
          : `Visit request sent for ${pet.name} on ${bookingInput.date} (${bookingInput.timeSlot}).`
      );
    } else {
      onShowAlert('error', 'Could not save your booking request.');
    }
  };

  return (
    <section className="page dog-details-page">
      <div className="details-top-bar">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          ← Back to Pets
        </button>

        {/* Owner-only toolbar for updating adoption status or editing/deleting the listing */}
        {owner && (
          <div className="details-owner-toolbar">
            <label htmlFor="owner-status-select" className="status-select-label">
              Adoption Status:
            </label>
            <select
              id="owner-status-select"
              value={pet.adoptionStatus}
              onChange={handleStatusChange}
              className="form-input status-select-input"
            >
              {ADOPTION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-sm btn-edit"
              onClick={() => setIsEditModalOpen(true)}
            >
              Edit Dog
            </button>
            <button
              type="button"
              className="btn btn-sm btn-delete"
              onClick={() => setShowDeleteConfirm(true)}
            >
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="dog-details-card">
        <div className="dog-gallery-column">
          <div className="dog-main-photo-frame">
            {mainPhoto ? (
              <img src={mainPhoto} alt={pet.name} className="dog-main-photo" />
            ) : (
              <div className="dog-main-photo-fallback">
                <PawIcon size={56} />
              </div>
            )}
            <span
              className={`pet-badge ${
                pet.category === 'lost' ? 'badge-lost' : 'badge-adoption'
              }`}
            >
              {pet.category === 'lost' ? 'Lost Pet' : 'For Adoption'}
            </span>
          </div>

          {/* Render clickable thumbnail strip only if the dog has more than 1 photo */}
          {gallery.length > 1 && (
            <div className="dog-thumbs-strip" aria-label="Additional dog photographs">
              {gallery.map((photo, index) => (
                <button
                  key={index}
                  type="button"
                  className={`dog-thumb-btn ${
                    index === activePhotoIndex ? 'active' : ''
                  }`}
                  onClick={() => setActivePhotoIndex(index)}
                >
                  <img
                    src={photo}
                    alt={`${pet.name} view ${index + 1}`}
                    className="dog-thumb-img"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="dog-info-column">
          <div className="details-title-row">
            <div>
              <h1 className="details-dog-name">{pet.name}</h1>
              <p className="details-breed-line">
                {pet.breed} • {pet.age} • {pet.gender}
              </p>
            </div>
            <span
              className={`details-status-pill ${
                pet.adoptionStatus === 'Adopted'
                  ? 'status-adopted'
                  : pet.adoptionStatus === 'Visit Scheduled'
                    ? 'status-scheduled'
                    : 'status-available'
              }`}
            >
              {pet.adoptionStatus}
            </span>
          </div>

          <div className="details-facts-grid">
            <div className="detail-fact-box">
              <span className="detail-fact-label">Health Condition</span>
              <strong className="detail-fact-value">{pet.healthCondition}</strong>
            </div>
            <div className="detail-fact-box">
              <span className="detail-fact-label">Vaccination</span>
              <strong className="detail-fact-value">{pet.vaccinationStatus}</strong>
            </div>
            <div className="detail-fact-box">
              <span className="detail-fact-label">Location</span>
              <strong className="detail-fact-value">
                {pet.location} ({pet.pincode})
              </strong>
            </div>
            <div className="detail-fact-box">
              <span className="detail-fact-label">Caregiver Contact</span>
              <strong className="detail-fact-value">
                {owner && !pet.isDemo
                  ? `+91 ${pet.mobile}`
                  : pet.isDemo
                    ? 'Demo Listing (No real contact)'
                    : 'Shared after booking approval'}
              </strong>
            </div>
          </div>

          <div className="details-story-block">
            <h2 className="details-subheading">Personality &amp; Behaviour</h2>
            <p className="details-paragraph">{pet.personality}</p>
          </div>

          <div className="details-story-block">
            <h2 className="details-subheading">Rescue Story</h2>
            <p className="details-paragraph">{pet.rescueStory}</p>
          </div>

          <div className="details-visiting-box">
            <h2 className="details-subheading">Available Visiting Schedule</h2>
            <p className="visiting-line">
              <strong>Days:</strong> {pet.visitingDays.join(', ')}
            </p>
            <p className="visiting-line">
              <strong>Time Slots:</strong> {pet.visitingTimeSlots.join(' • ')}
            </p>
          </div>

          {/* Disable booking if dog is Adopted or if user already has an active request */}
          <div className="details-booking-cta">
            {isAdopted ? (
              <div className="booking-status-note adopted-note">
                {pet.name} has already found a forever home. New visit requests are
                closed.
              </div>
            ) : activeUserBooking ? (
              <div className="booking-status-note">
                You have an active <strong>{activeUserBooking.status}</strong> visit
                request on <strong>{activeUserBooking.date}</strong> (
                {activeUserBooking.timeSlot}). Manage it on your Dashboard.
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-lg btn-block"
                onClick={() => setIsBookingModalOpen(true)}
              >
                Book a Visit to Meet {pet.name}
              </button>
            )}
          </div>
        </div>
      </div>

      <BookingModal
        isOpen={isBookingModalOpen}
        pet={pet}
        currentUser={currentUser}
        existingBookings={bookings}
        onClose={() => setIsBookingModalOpen(false)}
        onSubmitBooking={handleCreateBooking}
      />

      <PetModal
        isOpen={isEditModalOpen}
        mode="edit"
        initialPet={pet}
        defaultMobile={currentUser ? currentUser.mobile : ''}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleEditSave}
      />

      <ConfirmModal
        isOpen={showDeleteConfirm}
        pet={pet}
        onCancel={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeletePet}
      />

      {pendingAdoptedStatus && (
        <div
          className="modal-backdrop"
          onClick={() => setPendingAdoptedStatus(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="modal-card modal-card-sm"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="confirm-body">
              <div className="adopted-confirm-icon" aria-hidden="true">
                <PawIcon size={26} />
              </div>
              <h2 className="modal-title">Mark {pet.name} as Adopted?</h2>
              <p className="confirm-message">
                Marking {pet.name} as <strong>Adopted</strong> will celebrate their
                adoption and disable new visit requests.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setPendingAdoptedStatus(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={confirmMarkAdopted}
              >
                Confirm Adoption
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default DogDetailsPage;
