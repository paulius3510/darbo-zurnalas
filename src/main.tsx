import React from 'react'
import ReactDOM from 'react-dom/client'
import WorkHoursJournal from './WorkHoursJournal'
import './index.css'

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/darbo-zurnalas/sw.js')
  })
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <WorkHoursJournal />
  </React.StrictMode>,
)
