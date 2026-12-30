import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource/anton/latin-400.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'
import App from './App'
import { loadPortfolio } from './data/cms'
Promise.allSettled([
  loadPortfolio(),
  document.fonts.load('400 32px Anton'),
  document.fonts.load('700 32px "Barlow Condensed"'),
]).then(() =>
  createRoot(document.getElementById('root')!).render(
    <BrowserRouter>
      <App />
    </BrowserRouter>,
  ),
)
