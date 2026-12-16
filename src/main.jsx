import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import { mount } from './mount.jsx'
import './index.css'
import { loadPennyWhenIdle } from './services/penny'

// A prerendered page that carries its data is hydrated; anything else is
// rendered from nothing, as before. See mount.jsx and services/pageData.js.
// WO-4.60.
mount({
  container: document.getElementById('root'),
  doc: document,
  pathname: window.location.pathname,
  app: <App />,
  createRoot,
  hydrateRoot,
})

// Penny, the AI assistant: off unless the build sets VITE_PENNY=on. WO-4.72.
loadPennyWhenIdle()
