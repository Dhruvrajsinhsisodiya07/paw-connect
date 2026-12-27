/*
  PetsPage.jsx — Protected Dog Listings & CRUD Page
  Implements Create, Read, Update, and Delete (CRUD) operations on localStorage ("pets"),
  search & category filtering, Card vs Table view switching, and owner-based privacy.
*/
import React, { useState } from 'react';
import ConfirmModal from '../components/ConfirmModal';
import PawIcon from '../components/PawIcon';
import PetModal from '../components/PetModal';
import { isPetOwner, normalizePet } from '../utils/petHelpers';
import { getFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';

// Returns the CSS class name for each adoption status badge
function getAdoptionBadgeClass(status) {
  if (status === 'Adopted') {
    return 'status-adopted';
  }
  if (status === 'Visit Scheduled') {
    return 'status-scheduled';
  }
  return 'status-available';
}

function PetsPage({ currentUser, onViewDogDetails, onShowAlert }) {
  // Read initial pets list from localStorage ("pets")
  const [pets, setPets] = useState(() => getFromStorage(STORAGE_KEYS.PETS, []));
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'adoption' | 'lost'
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  // State controlling the Add/Edit modal popup
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [editingPet, setEditingPet] = useState(null);

  // Stores the pet selected for deletion so ConfirmModal can ask before removing
  const [petToDelete, setPetToDelete] = useState(null);

  // Helper that saves the updated array to localStorage first, then updates React state
  const persistPets = (nextPets) => {
    const isSaved = saveToStorage(STORAGE_KEYS.PETS, nextPets);
    if (!isSaved) {
      onShowAlert(
        'error',
        'Storage limit reached. Please use smaller or fewer photos.'
      );
      return false;
    }
    setPets(nextPets);
    return true;
  };

  const openAddModal = () => {
    setModalMode('add');
    setEditingPet(null);
    setIsModalOpen(true);
  };

  const openEditModal = (pet) => {
    setModalMode('edit');
    setEditingPet(pet);
    setIsModalOpen(true);
  };

  // Handles both Create (new pet) and Update (editing existing pet) CRUD operations
  const handleSavePet = (petData) => {
    if (modalMode === 'edit' && editingPet) {
      // Update only the matching pet ID using .map(), keeping all other dogs unchanged
      const updated = pets.map((item) =>
        item.id === editingPet.id
          ? {
              ...item,
              ...petData,
              ownerId: item.ownerId || (currentUser ? currentUser.id : null),
              ownerName: item.ownerName || (currentUser ? currentUser.fullName : ''),
              updatedAt: new Date().toISOString(),
            }
          : item
      );
      if (persistPets(updated)) {
        setIsModalOpen(false);
        setEditingPet(null);
        onShowAlert('success', `Updated "${petData.name}" successfully.`);
      }
      return;
    }

    // Create a new pet record with ownerId attached so only the creator can edit/manage it
    const newPet = {
      id: Date.now().toString(),
      ...petData,
      ownerId: currentUser ? currentUser.id : null,
      ownerName: currentUser ? currentUser.fullName : '',
      createdAt: new Date().toISOString(),
    };

    // Place the newest dog at the start of the array
    if (persistPets([newPet, ...pets])) {
      setIsModalOpen(false);
      onShowAlert('success', `"${petData.name}" has been posted on PawConnect!`);
    }
  };

  // Delete CRUD operation: removes the selected dog using .filter() after confirmation
  const handleConfirmDelete = () => {
    if (!petToDelete) {
      return;
    }

    const remaining = pets.filter((item) => item.id !== petToDelete.id);
    if (persistPets(remaining)) {
      onShowAlert('success', `Removed "${petToDelete.name}" from listings.`);
      setPetToDelete(null);
    }
  };

  // Ensure every stored record has safe default values for all fields
  const normalizedPets = pets.map(normalizePet);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Filter dogs by selected category tab AND search text
  const visiblePets = normalizedPets.filter((pet) => {
    const matchesFilter =
      activeFilter === 'all' ||
      (activeFilter === 'lost' ? pet.category === 'lost' : pet.category !== 'lost');

    if (!matchesFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    // Allow searching by mobile number ONLY if the logged-in user owns that listing
    const ownerMatch = isPetOwner(pet, currentUser) && pet.mobile.includes(normalizedQuery);
    return (
      pet.name.toLowerCase().includes(normalizedQuery) ||
      pet.breed.toLowerCase().includes(normalizedQuery) ||
      pet.location.toLowerCase().includes(normalizedQuery) ||
      pet.pincode.includes(normalizedQuery) ||
      ownerMatch
    );
  });

  return (
    <section className="page pets-page">
      <div className="pets-header-card">
        <div className="pets-header-top">
          <div>
            <h1 className="page-title">Adoptable Dogs &amp; Lost Pet Alerts</h1>
            <p className="page-subtitle">
              Learn each dog&apos;s story, health status, and personality, then book a
              visit to meet them in person.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            + Post a Dog
          </button>
        </div>

        <div className="pets-controls-bar">
          <div className="filter-tabs" role="tablist" aria-label="Filter dog listings">
            <button
              type="button"
              className={`filter-tab ${activeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              All ({normalizedPets.length})
            </button>
            <button
              type="button"
              className={`filter-tab ${activeFilter === 'adoption' ? 'active' : ''}`}
              onClick={() => setActiveFilter('adoption')}
            >
              For Adoption (
              {normalizedPets.filter((p) => p.category !== 'lost').length})
            </button>
            <button
              type="button"
              className={`filter-tab ${activeFilter === 'lost' ? 'active' : ''}`}
              onClick={() => setActiveFilter('lost')}
            >
              Lost Pets ({normalizedPets.filter((p) => p.category === 'lost').length})
            </button>
          </div>

          <div className="pets-right-tools">
            <input
              type="search"
              placeholder="Search name, breed, location, pincode..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="search-input"
              aria-label="Search dogs"
            />
            <div className="view-switch">
              <button
                type="button"
                className={`view-btn ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => setViewMode('cards')}
              >
                Cards
              </button>
              <button
                type="button"
                className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
              >
                Table
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Show empty state if no dogs exist, or no-results state if filters match 0 dogs */}
      {normalizedPets.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-paw-circle" aria-hidden="true">
            <PawIcon size={34} />
          </div>
          <h2 className="empty-title">No Dogs Posted Yet</h2>
          <p className="empty-description">
            Share photographs, breed, health condition, personality, and visiting hours
            to help a dog meet their future family.
          </p>
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            Post Your First Dog
          </button>
        </div>
      ) : visiblePets.length === 0 ? (
        <div className="empty-state-card">
          <h2 className="empty-title">No Matching Dogs Found</h2>
          <p className="empty-description">
            Try clearing your search or switching the category filter above.
          </p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSearchQuery('');
              setActiveFilter('all');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="pets-grid">
          {visiblePets.map((pet) => {
            const isLost = pet.category === 'lost';
            const owner = isPetOwner(pet, currentUser);
            return (
              <article key={pet.id} className="pet-card">
                <div className="pet-card-media">
                  {pet.image ? (
                    <img src={pet.image} alt={pet.name} className="pet-card-img" />
                  ) : (
                    <div className="pet-card-fallback">
                      <PawIcon size={42} />
                    </div>
                  )}
                  <span className={`pet-badge ${isLost ? 'badge-lost' : 'badge-adoption'}`}>
                    {isLost ? 'Lost Pet' : 'For Adoption'}
                  </span>
                  <span
                    className={`pet-status-badge ${getAdoptionBadgeClass(
                      pet.adoptionStatus
                    )}`}
                  >
                    {pet.adoptionStatus}
                  </span>
                </div>

                <div className="pet-card-body">
                  <div className="pet-card-title-row">
                    <h2 className="pet-card-name">{pet.name}</h2>
                    <span className="pincode-pill">{pet.location}</span>
                  </div>

                  <p className="pet-breed-age">
                    {pet.breed} • {pet.age}
                  </p>

                  <p className="pet-personality-snippet">{pet.personality}</p>

                  <div className="pet-meta-tags">
                    <span className="meta-chip">{pet.vaccinationStatus}</span>
                    {pet.isDemo && <span className="meta-chip">Sample Listing</span>}
                    {/* Privacy guard: only show the owner's mobile number to the authorized owner */}
                    {owner && !pet.isDemo && (
                      <span className="meta-chip owner-chip">
                        Owner: +91 {pet.mobile}
                      </span>
                    )}
                  </div>

                  <div
                    className={`pet-card-actions ${
                      owner
                        ? 'has-owner-actions'
                        : pet.isDemo
                          ? 'has-demo-actions'
                          : ''
                    }`}
                  >
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => onViewDogDetails(pet.id)}
                    >
                      View Details
                    </button>
                    {owner && (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm btn-edit"
                          onClick={() => openEditModal(pet)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-delete"
                          onClick={() => setPetToDelete(pet)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {!owner && pet.isDemo && (
                      <button
                        type="button"
                        className="btn btn-sm btn-delete"
                        onClick={() => setPetToDelete(pet)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="pets-table">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Dog Name</th>
                  <th>Breed &amp; Age</th>
                  <th>Status</th>
                  <th>Location</th>
                  <th>Contact</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visiblePets.map((pet) => {
                  const owner = isPetOwner(pet, currentUser);
                  return (
                    <tr key={pet.id}>
                      <td>
                        {pet.image ? (
                          <img
                            src={pet.image}
                            alt={pet.name}
                            className="table-pet-avatar"
                          />
                        ) : (
                          <div className="table-pet-fallback">
                            <PawIcon size={18} />
                          </div>
                        )}
                      </td>
                      <td className="cell-name">{pet.name}</td>
                      <td>
                        {pet.breed} ({pet.age})
                      </td>
                      <td>
                        <span
                          className={`table-status ${getAdoptionBadgeClass(
                            pet.adoptionStatus
                          )}`}
                        >
                          {pet.adoptionStatus}
                        </span>
                      </td>
                      <td>
                        {pet.location} ({pet.pincode})
                      </td>
                      <td>
                        {owner && !pet.isDemo
                          ? `+91 ${pet.mobile}`
                          : pet.isDemo
                            ? 'Sample listing'
                            : 'Book visit to connect'}
                      </td>
                      <td className="text-right">
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => onViewDogDetails(pet.id)}
                          >
                            View
                          </button>
                          {owner && (
                            <>
                              <button
                                type="button"
                                className="btn btn-sm btn-edit"
                                onClick={() => openEditModal(pet)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-delete"
                                onClick={() => setPetToDelete(pet)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                          {!owner && pet.isDemo && (
                            <button
                              type="button"
                              className="btn btn-sm btn-delete"
                              onClick={() => setPetToDelete(pet)}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PetModal
        isOpen={isModalOpen}
        mode={modalMode}
        initialPet={editingPet}
        defaultMobile={currentUser ? currentUser.mobile : ''}
        onClose={() => {
          setIsModalOpen(false);
          setEditingPet(null);
        }}
        onSave={handleSavePet}
      />

      <ConfirmModal
        isOpen={Boolean(petToDelete)}
        pet={petToDelete}
        onCancel={() => setPetToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}

export default PetsPage;
