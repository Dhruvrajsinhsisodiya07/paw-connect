/*
  main.jsx — Application Entry Point
  Connects React to the HTML page (index.html) and starts rendering <App />.
*/
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { initializeSeedDogs } from './data/seedDogs.js';
import './styles/main.css'; // Global plain CSS loaded once for the entire app

// Populate 8 sample dog profiles into localStorage on the very first visit
// Running this before React renders guarantees Home and Pets pages see the seed data immediately
initializeSeedDogs();

// Find <div id="root"> in index.html and render our React component tree inside it
// StrictMode helps catch common bugs during development
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
