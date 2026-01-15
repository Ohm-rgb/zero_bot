# 🏆 Gold EA Trading Dashboard

> Professional Progressive Web App for Gold (XAU/USD) Trading with MT5 Integration

[![PWA](https://img.shields.io/badge/PWA-Enabled-success)](https://web.dev/progressive-web-apps/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## ✨ Features

- 📊 **Real-time Dashboard** - Portfolio, Active Orders, Statistics
- 🤖 **EA Controls** - Auto-trading controls with risk management
- 📱 **PWA Support** - Install as desktop/mobile app
- 🌙 **Premium UI** - Glass morphism design with gold theme
- ⚡ **Offline Mode** - Service worker caching
- 🔗 **MT5 API Ready** - Connection interface prepared

## 🚀 Quick Start

### Option 1: Open Directly
Simply open `index.html` in your browser

### Option 2: Local Server
```bash
# Using Python
python -m http.server 8000

# Using npx
npx serve

# Using Live Server (VS Code)
# Install Live Server extension, right-click index.html → Open with Live Server
```

Then visit: `http://localhost:8000`

## 📱 Install as App

### Desktop (Chrome/Edge):
1. Open the dashboard
2. Click install icon in address bar
3. Or: Menu (⋮) → "Install Gold EA Dashboard"

### Mobile:
1. Open in Chrome/Safari  
2. Menu (⋮) → "Add to Home Screen"

## 🏗️ Tech Stack

- **HTML5** - Structure
- **CSS3** - Glass morphism styling, animations
- **Vanilla JavaScript** - No frameworks, pure performance
- **PWA** - Manifest + Service Worker

## 📁 Project Structure

```
test/
├── index.html           # Main HTML
├── style.css            # Styling
├── script.js            # Logic & interactivity
├── manifest.json        # PWA configuration
├── service-worker.js    # Offline support
└── icons/               # App icons
    ├── icon-192.png
    └── icon-512.png
```

## 🎨 Sections

### 1. Portfolio
- Risk metrics (Drawdown, Exposure, Margin, Risk/Reward)
- Recent trades history

### 2. Active Orders
- Real-time order tracking
- P/L monitoring

### 3. Statistics Card
- Balance, Equity tracking
- Daily profit progress
- Win rate statistics

### 4. EA Controls
- Auto-trading toggle
- Performance metrics
- Quick actions (Pause, Stop, Restart, Close All)
- Risk level selector
- System log

## 🔧 Configuration

### MT5 API Integration
Update the `toggleMT5API()` function in `script.js` to connect to your MT5 API endpoint.

### Customization
- **Colors**: Edit CSS variables in `style.css`
- **Layout**: Adjust grid in `.dashboard-grid`
- **Zoom**: Change `zoom` property in `.app-container`

## 📊 Screenshot

![Gold EA Dashboard](https://via.placeholder.com/1200x600/0a0e27/d4af37?text=Gold+EA+Dashboard)

## 📄 License

MIT License - feel free to use for personal or commercial projects

## 👨‍💻 Author

Built with ❤️ for gold traders

---

**⭐ Star this repo if you find it useful!**
