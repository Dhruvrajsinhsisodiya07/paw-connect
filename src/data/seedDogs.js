/*
  seedDogs.js — Preloaded Demo Dog Profiles & One-Time Initialization
  Populates 8 sample dog profiles on a user's first visit so the website feels
  welcoming instead of empty, while leaving user-created data untouched.
*/
import { getFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';

// LocalStorage flag that remembers whether seed dogs have already been added
export const SEED_FLAG_KEY = 'pawconnect_seed_initialized';

// Sample dog records referencing local optimized images in public/images/dogs/
export const SEED_DOGS = [
  {
    id: 'seed-dog-1',
    name: 'Kaju',
    breed: 'Indian Pariah (Indie)',
    age: '1.5 years',
    gender: 'Male',
    personality:
      'Sunbeam chaser who greets everyone with gentle tail wags and loves quiet evening walks.',
    healthCondition: 'Healthy, dewormed, and energetic',
    vaccinationStatus: 'Fully Vaccinated',
    rescueStory:
      'Found huddled near a neighborhood tea stall during monsoon rains as a young pup, Kaju blossomed in foster care into a trusting, affectionate companion.',
    adoptionStatus: 'Available for Adoption',
    category: 'adoption',
    location: 'Navrangpura Area (Demo Listing)',
    pincode: '380009',
    mobile: '',
    ownerId: 'demo-seed-owner',
    ownerName: 'PawConnect Demo Listing',
    isDemo: true,
    visitingDays: ['Wednesday', 'Saturday', 'Sunday'],
    visitingTimeSlots: ['10:00 AM - 12:00 PM', '04:00 PM - 06:00 PM'],
    image: '/images/dogs/kaju.jpg',
    images: ['/images/dogs/kaju.jpg'],
    createdAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'seed-dog-2',
    name: 'Barfi',
    breed: 'Labrador Retriever',
    age: '3 years',
    gender: 'Female',
    personality:
      'Joyful foodie who knows sit and paw, adores belly rubs, and gets along wonderfully with children.',
    healthCondition: 'Healthy weight, clear eyes and coat',
    vaccinationStatus: 'Fully Vaccinated',
    rescueStory:
      'Her previous family relocated overseas and reached out for a caring local home where Barfi can continue enjoying daily park playtime.',
    adoptionStatus: 'Available for Adoption',
    category: 'adoption',
    location: 'Bandra West Area (Demo Listing)',
    pincode: '400050',
    mobile: '',
    ownerId: 'demo-seed-owner',
    ownerName: 'PawConnect Demo Listing',
    isDemo: true,
    visitingDays: ['Tuesday', 'Friday', 'Saturday'],
    visitingTimeSlots: ['09:00 AM - 11:00 AM', '05:00 PM - 07:00 PM'],
    image: '/images/dogs/barfi.jpg',
    images: ['/images/dogs/barfi.jpg'],
    createdAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: 'seed-dog-3',
    name: 'Milo',
    breed: 'Golden Retriever',
    age: '4 years',
    gender: 'Male',
    personality:
      'Calm, patient indoor companion who rests happily beside your desk and loves carrying soft plush toys.',
    healthCondition: 'Healthy, regular vet checkups completed',
    vaccinationStatus: 'Fully Vaccinated',
    rescueStory:
      'Cared for by a foster volunteer after his elderly guardian passed away, Milo is ready to bring steady warmth to a peaceful household.',
    adoptionStatus: 'Visit Scheduled',
    category: 'adoption',
    location: 'Indiranagar Area (Demo Listing)',
    pincode: '560038',
    mobile: '',
    ownerId: 'demo-seed-owner',
    ownerName: 'PawConnect Demo Listing',
    isDemo: true,
    visitingDays: ['Saturday', 'Sunday'],
    visitingTimeSlots: ['10:00 AM - 12:00 PM', '02:00 PM - 04:00 PM'],
    image: '/images/dogs/milo.jpg',
    images: ['/images/dogs/milo.jpg'],
    createdAt: '2026-12-20T11:00:00.000Z',
  },
  {
    id: 'seed-dog-4',
    name: 'Coco',
    breed: 'Beagle',
    age: '2 years',
    gender: 'Female',
    personality:
      'Curious scent-detective with floppy ears, playful energy, and a soft spot for cozy afternoon naps.',
    healthCondition: 'Active and healthy, microchipped',
    vaccinationStatus: 'Fully Vaccinated',
    rescueStory:
      'Rescued from an overcrowded backyard situation, Coco learned leash manners quickly and loves sniffing out treats in puzzle toys.',
    adoptionStatus: 'Available for Adoption',
    category: 'adoption',
    location: 'Kothrud Area (Demo Listing)',
    pincode: '411038',
    mobile: '',
    ownerId: 'demo-seed-owner',
    ownerName: 'PawConnect Demo Listing',
    isDemo: true,
    visitingDays: ['Thursday', 'Saturday', 'Sunday'],
    visitingTimeSlots: ['09:00 AM - 11:00 AM', '04:00 PM - 06:00 PM'],
    image: '/images/dogs/coco.jpg',
    images: ['/images/dogs/coco.jpg'],
    createdAt: '2026-12-20T12:00:00.000Z',
  },
  {
    id: 'seed-dog-5',
    name: 'Sheru',
    breed: 'German Shepherd',
    age: '3.5 years',
    gender: 'Male',
    personality:
      'Loyal, attentive protector who bonds deeply with his handler and thrives on structured morning walks.',
    healthCondition: 'Strong and healthy, joint-friendly diet',
    vaccinationStatus: 'Fully Vaccinated',
    rescueStory:
      'Found wandering near a highway rest stop with an old frayed collar, Sheru recovered swiftly and proved to be deeply gentle once he trusts you.',
    adoptionStatus: 'Available for Adoption',
    category: 'adoption',
    location: 'Lajpat Nagar Area (Demo Listing)',
    pincode: '110024',
    mobile: '',
    ownerId: 'demo-seed-owner',
    ownerName: 'PawConnect Demo Listing',
    isDemo: true,
    visitingDays: ['Monday', 'Wednesday', 'Saturday'],
    visitingTimeSlots: ['09:00 AM - 11:00 AM', '04:00 PM - 06:00 PM'],
    image: '/images/dogs/sheru.jpg',
    images: ['/images/dogs/sheru.jpg'],
    createdAt: '2026-12-20T13:00:00.000Z',
  },
  {
    id: 'seed-dog-6',
    name: 'Tara',
    breed: 'Mixed-Breed Rescue',
    age: '2.5 years',
    gender: 'Female',
    personality:
      'Sweet-natured shadow who loves leaning against your legs and greets friendly dogs politely on walks.',
    healthCondition: 'Spayed, healthy, recovered from minor paw injury',
    vaccinationStatus: 'Fully Vaccinated',
    rescueStory:
      'After healing from a minor paw sprain at a community foster home, Tara now trots joyfully and charms every visitor she meets.',
    adoptionStatus: 'Available for Adoption',
    category: 'adoption',
    location: 'Adyar Area (Demo Listing)',
    pincode: '600020',
    mobile: '',
    ownerId: 'demo-seed-owner',
    ownerName: 'PawConnect Demo Listing',
    isDemo: true,
    visitingDays: ['Friday', 'Saturday', 'Sunday'],
    visitingTimeSlots: ['10:00 AM - 12:00 PM', '05:00 PM - 07:00 PM'],
    image: '/images/dogs/tara.jpg',
    images: ['/images/dogs/tara.jpg'],
    createdAt: '2026-12-20T14:00:00.000Z',
  },
  {
    id: 'seed-dog-7',
    name: 'Cookie',
    breed: 'Indie Rescue Mix',
    age: '10 months',
    gender: 'Female',
    personality:
      'Bouncy, quick-learning pup with an expressive head tilt who loves squeaky toys and evening zoomies.',
    healthCondition: 'Healthy pup, deworming up to date',
    vaccinationStatus: 'Partially Vaccinated',
    rescueStory:
      'The last of three siblings rescued from an empty warehouse lot, Cookie is already crate-comfortable and eager to learn new tricks.',
    adoptionStatus: 'Available for Adoption',
    category: 'adoption',
    location: 'Malviya Nagar Area (Demo Listing)',
    pincode: '302017',
    mobile: '',
    ownerId: 'demo-seed-owner',
    ownerName: 'PawConnect Demo Listing',
    isDemo: true,
    visitingDays: ['Tuesday', 'Thursday', 'Sunday'],
    visitingTimeSlots: ['02:00 PM - 04:00 PM', '04:00 PM - 06:00 PM'],
    image: '/images/dogs/cookie.jpg',
    images: ['/images/dogs/cookie.jpg'],
    createdAt: '2026-12-20T15:00:00.000Z',
  },
  {
    id: 'seed-dog-8',
    name: 'Buddy',
    breed: 'Senior Mixed-Breed Rescue',
    age: '7 years',
    gender: 'Male',
    personality:
      'Soulful, low-energy gentleman who prefers slow strolls, warm blankets, and quiet companionship.',
    healthCondition: 'Stable senior health, mild arthritis managed with walks',
    vaccinationStatus: 'Fully Vaccinated',
    rescueStory:
      'Surrendered when his lifelong caretaker entered assisted living, Buddy has endless patience and would thrive in a calm, loving home.',
    adoptionStatus: 'Available for Adoption',
    category: 'adoption',
    location: 'Jubilee Hills Area (Demo Listing)',
    pincode: '500033',
    mobile: '',
    ownerId: 'demo-seed-owner',
    ownerName: 'PawConnect Demo Listing',
    isDemo: true,
    visitingDays: ['Saturday', 'Sunday'],
    visitingTimeSlots: ['10:00 AM - 12:00 PM', '05:00 PM - 07:00 PM'],
    image: '/images/dogs/buddy.jpg',
    images: ['/images/dogs/buddy.jpg'],
    createdAt: '2026-12-20T16:00:00.000Z',
  },
];

/**
 * Seeds initial sample dog profiles once on first visit without overwriting
 * existing user-created listings or restoring deleted dogs on refresh.
 */
export function initializeSeedDogs() {
  try {
    // If seeding already ran earlier, exit immediately so refreshes do not duplicate
    // sample dogs and deleted dogs do not come back automatically
    const alreadyInitialized = localStorage.getItem(SEED_FLAG_KEY);
    if (alreadyInitialized === 'true') {
      return;
    }

    // Preserve any dogs the user has already added in localStorage
    const existingPets = getFromStorage(STORAGE_KEYS.PETS, []);
    const existingIds = new Set(existingPets.map((pet) => pet.id));
    // Only append sample dogs whose IDs are not already present
    const seedToAdd = SEED_DOGS.filter((dog) => !existingIds.has(dog.id));
    const mergedPets = [...existingPets, ...seedToAdd];

    const saved = saveToStorage(STORAGE_KEYS.PETS, mergedPets);
    if (saved) {
      // Mark initialization complete so this function runs only once
      localStorage.setItem(SEED_FLAG_KEY, 'true');
    }
  } catch (error) {
    console.error('Failed to initialize sample dog profiles:', error);
  }
}
