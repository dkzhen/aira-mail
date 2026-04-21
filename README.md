# AiraMail

AI-powered temporary email service frontend. Clean, minimal, premium design.

## Setup

1. Copy config example:
   ```bash
   cp config.example.js config.js
   ```

2. Edit `config.js` with your API credentials:
   ```js
   const CONFIG = {
     BASE_URL: 'https://your-api-worker-url.workers.dev',
     TOKEN: 'your_api_token_here',
     DOMAIN: 'your-default-domain.com',
     REFRESH_INTERVAL: 10000
   };
   ```

3. Serve static files (any web server):
   ```bash
   python3 -m http.server 3456
   # or
   npx serve .
   ```

## Features

- Generate disposable emails instantly
- Real-time inbox with auto-refresh
- AI-powered OTP detection
- Domain selection dropdown
- Message preview (text + HTML)
- Fully responsive design

## Config (not committed)

| File | Purpose |
|------|---------|
| `config.js` | Your API credentials (**DO NOT COMMIT**) |
| `config.example.js` | Template with placeholder values |

## Tech Stack

- HTML5 + CSS3 (custom properties)
- Vanilla JavaScript (no framework)
- Glassmorphism UI design

---

© 2026 AiraMail
