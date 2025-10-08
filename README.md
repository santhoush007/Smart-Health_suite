# Vitality Tracker

This is a Vite + React port of the single-file Vitality Tracker demo.

Quick start (Windows PowerShell):

1. Install dependencies

   npm install

2. Start dev server

   npm run dev


Notes:
- The app uses Firebase v10 modular SDK; replace the firebase config in `src/App.jsx` with your project's credentials.
- Tailwind CSS is used via CDN for simplicity in `src/styles.css`.
- Chart.js is used for rendering charts.
- The dev server will open at http://localhost:5173 by default.

Security:
- The example includes an API key in code (from your original file). Do not ship this to production. Use environment variables for sensitive data.
