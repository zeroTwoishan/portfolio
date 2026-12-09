import '@fontsource-variable/archivo/wdth.css'
import './styles/index.css'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'

// If the app fails, release the intro stage at once and drop html.js so everything rests in its final state.
const fail = (err) => {
  window.__intro?.release?.()
  document.documentElement.classList.remove('js')
  console.error(err)
}

const root = document.getElementById('root')
// Built pages arrive prerendered (scripts/prerender.mjs); the dev server serves an empty root.
try {
  if (root.firstElementChild) hydrateRoot(root, <App />, { onUncaughtError: fail })
  else createRoot(root, { onUncaughtError: fail }).render(<App />)
} catch (err) {
  fail(err)
}
