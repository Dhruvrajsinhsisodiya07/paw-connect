/*
  HomePage.jsx — Landing Page
  Introduces PawConnect's mission, shows live adoption/user counts from localStorage,
  and guides visitors to register, sign in, or browse dogs.
*/
import React from 'react';
import PawIcon from '../components/PawIcon';
import { getFromStorage, STORAGE_KEYS } from '../utils/storage';

function HomePage({ currentUser, onNavigate }) {
  // Read live counts from localStorage to show on the Community Pulse card
  const pets = getFromStorage(STORAGE_KEYS.PETS, []);
  const users = getFromStorage(STORAGE_KEYS.USERS, []);
  const adoptionCount = pets.filter((p) => p.category !== 'lost').length;
  const lostCount = pets.filter((p) => p.category === 'lost').length;

  // Data array mapped into the 3 feature pillar cards below the hero
  const pillars = [
    {
      tag: 'Adopt',
      title: 'Find a Loyal Companion',
      description:
        'Connect directly with pet caregivers in your area and give rescued or foster pets a safe, loving forever home.',
      tone: 'peach',
    },
    {
      tag: 'Reunite',
      title: 'Bring Lost Pets Home',
      description:
        'Post missing pet alerts with a photo and local pincode so caring neighbors can reach out the moment they spot them.',
      tone: 'teal',
    },
    {
      tag: 'Trust',
      title: 'Direct Owner Contact',
      description:
        'Verified community members share clear photos, phone numbers, and area pincodes for fast, heartfelt connections.',
      tone: 'amber',
    },
  ];

  return (
    <section className="page home-page">
      <div className="hero-card">
        <div className="hero-content">
          <span className="hero-pill">
            <PawIcon size={14} /> Community Pet Adoption &amp; Lost Pet Portal
          </span>
          <h1 className="hero-title">
            Every Paw Deserves a{' '}
            <span className="text-gradient">Warm, Loving Home</span>
          </h1>
          <p className="hero-description">
            PawConnect brings compassionate neighbors together to help adorable pets
            find forever families and reunite lost companions with the people who miss
            them most.
          </p>

          {/* Show different action buttons depending on whether the user is logged in */}
          <div className="hero-actions">
            {currentUser ? (
              <>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => onNavigate('pets')}
                >
                  Explore &amp; Post Pets
                </button>
                <button
                  type="button"
                  className="btn btn-teal-outline btn-lg"
                  onClick={() => onNavigate('dashboard')}
                >
                  My Profile
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => onNavigate('register')}
                >
                  Join PawConnect
                </button>
                <button
                  type="button"
                  className="btn btn-teal-outline btn-lg"
                  onClick={() => onNavigate('login')}
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>

        <div className="hero-visual">
          <div className="heart-card">
            <div className="heart-card-top">
              <span className="heart-icon-circle">
                <PawIcon size={28} />
              </span>
              <div>
                <p className="heart-card-kicker">Community Pulse</p>
                <h2 className="heart-card-heading">Active Care Network</h2>
              </div>
            </div>

            <div className="pulse-metrics">
              <div className="pulse-metric">
                <span className="pulse-number">{adoptionCount}</span>
                <span className="pulse-label">For Adoption</span>
              </div>
              <div className="pulse-metric">
                <span className="pulse-number teal">{lostCount}</span>
                <span className="pulse-label">Lost Alerts</span>
              </div>
              <div className="pulse-metric">
                <span className="pulse-number amber">{users.length}</span>
                <span className="pulse-label">Pet Lovers</span>
              </div>
            </div>

            <p className="heart-card-note">
              {currentUser
                ? `Signed in as ${currentUser.fullName}. Ready to post or update pet listings.`
                : 'Sign in or create an account to post pets for adoption or report a lost pet.'}
            </p>
          </div>
        </div>
      </div>

      <div className="pillars-grid">
        {pillars.map((item) => (
          <article key={item.tag} className={`pillar-card tone-${item.tone}`}>
            <span className="pillar-tag">{item.tag}</span>
            <h2 className="pillar-title">{item.title}</h2>
            <p className="pillar-description">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default HomePage;
