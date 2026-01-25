import React from 'react'
import ReactDOM from 'react-dom/client'
import AnalyticsDashboard from './AnalyticsDashboard'
import './index.css'

// Start rendering immediately
const rootElement = document.getElementById('root')
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <AnalyticsDashboard />
    </React.StrictMode>,
  )
}
