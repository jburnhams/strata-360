import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { ThemeProvider, startClientLog } from 'strata-react'
import App from './App'

// Browser errors and slow or failed requests go to the site's one collector.
startClientLog({ app: 'strata-360' })

createRoot(document.getElementById('root')!).render(<StrictMode><ThemeProvider><App /></ThemeProvider></StrictMode>)
