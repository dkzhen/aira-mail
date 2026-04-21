# 📧 AiraMail

> AI-Powered Temporary Email Service - Secure, Private, Instant

A modern, lightweight temporary email service built with Vite. Generate disposable email addresses instantly without signup or tracking.

![AiraMail](public/ss-1.png)

## ✨ Features

- 🚀 **Instant Setup** - No registration required, ready in seconds
- 🔒 **Private & Anonymous** - No tracking, no logs, auto-delete
- 🤖 **AI Smart Filter** - Auto-detect OTP, spam, and important messages
- ⚡ **Lightning Fast** - Built with Vite for optimal performance
- 📱 **Responsive Design** - Works perfectly on all devices
- 🎨 **Modern UI** - Clean, minimal design with Space Mono typography

## 🚀 Quick Start

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/dkzhen/airamail.git
cd airamail

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your API credentials
```

### Development

```bash
npm run dev
```

Server will run at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

Output will be in `dist/` folder

### Preview Production Build

```bash
npm run preview
```

## 📁 Project Structure

```
airamail/
├── index.html          # Entry point
├── public/             # Static assets
│   ├── aira_mail-nobg.png
│   ├── aira_mail-bg.png
│   └── favicon.ico
├── src/                # Source code
│   ├── main.js         # Main JavaScript (ES modules)
│   └── style.css       # Styles
├── .env                # Environment variables (not committed)
├── .env.example        # Environment variables template
├── package.json        # Dependencies
├── vite.config.js      # Vite configuration
└── dist/               # Build output (generated)
```

## 🔧 Configuration

Create a `.env` file in the root directory:

```env
VITE_BASE_URL=https://your-api-url.workers.dev
VITE_TOKEN=your_api_token
VITE_DOMAIN=your-domain.com
VITE_REFRESH_INTERVAL=10000
```

## 🎨 Tech Stack

- **Framework**: Vite 5.2
- **Language**: Vanilla JavaScript (ES6+)
- **Styling**: CSS3 with CSS Variables
- **Fonts**:
  - Playfair Display (Logo)
  - Space Mono (Content)
- **Icons**: Inline SVG

## 🌐 Deployment

### Vercel

```bash
npm run build
vercel --prod
```

### Netlify

```bash
npm run build
netlify deploy --prod --dir=dist
```

### Cloudflare Pages

```bash
npm run build
# Upload dist/ folder to Cloudflare Pages
```

## 📝 API Endpoints

The app connects to a backend API with the following endpoints:

- `GET /domains` - Get available email domains
- `POST /generate` - Generate new temporary email
- `GET /inbox/:id` - Get inbox messages
- `GET /message/:id` - Get specific message
- `GET /code/:id` - Extract OTP code
- `DELETE /email/:id` - Delete email

## 🎯 Features in Detail

### AI-Powered Detection

- Automatically categorizes emails
- Highlights OTP codes
- Detects spam and phishing
- Summarizes long messages

### Privacy First

- No user registration
- No tracking or analytics
- Auto-delete after reading
- No data retention

### Developer Friendly

- Hot Module Replacement (HMR)
- Fast build times with esbuild
- Tree-shaking for minimal bundle size
- Modern ES modules

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

**Zhen**

- Website: [dkzhen.org](https://dkzhen.org)
- GitHub: [@dkzhen](https://github.com/dkzhen)

## 🙏 Acknowledgments

- Built with ⚡ [Vite](https://vitejs.dev/)
- Fonts from [Google Fonts](https://fonts.google.com/)
- Icons: Custom SVG

---

<p align="center">Made with ❤️ and AI by <a href="https://dkzhen.org">Zhen</a></p>
