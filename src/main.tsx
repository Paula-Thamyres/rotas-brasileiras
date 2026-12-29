import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SalaOnline } from './components/online/SalaOnline.tsx'

const modoOnline = new URLSearchParams(window.location.search).has('online')

createRoot(document.getElementById('root')!).render(
  <StrictMode>{modoOnline ? <SalaOnline /> : <App />}</StrictMode>,
)
