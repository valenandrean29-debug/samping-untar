import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import FloatingDonationButton from './FloatingDonationButton.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <FloatingDonationButton />
  </StrictMode>,
)
