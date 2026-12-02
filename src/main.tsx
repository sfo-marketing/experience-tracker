import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'mapbox-gl/dist/mapbox-gl.css'
import './styles/colors_and_type.css'
import './styles/global.css'
import App from './App.tsx'
import { config } from './config/env'

document.title = config.appTitle

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
