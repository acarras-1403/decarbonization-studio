import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/source-serif-4/latin-600.css'
import '@fontsource/source-sans-3/latin-400.css'
import '@fontsource/source-sans-3/latin-600.css'
import './index.css'
import App from './App.jsx'
import { StudioProvider } from './lib/state.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StudioProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StudioProvider>
  </React.StrictMode>,
)
