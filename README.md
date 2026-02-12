# 💰 Price Drop Notifier

Embeddable price-drop notification widget with auto-injection userscript for Amazon and eBay.

**Bundle Size:** 4.3 KB gzipped | **No Dependencies** | **TypeScript** | **Zero Frameworks**

---

## Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install widget dependencies
cd widget
npm install

# Install server dependencies
cd ../server
npm install
```

### 2. Build the Widget

```bash
cd widget
npm run build
```

This creates bundles in `widget/dist/`:

- `price-drop-widget.umd.min.js` (4.3 KB gzipped)
- `price-drop-widget.esm.min.js` (4.3 KB gzipped)

### 3. Copy Bundles to Server

```bash
cd ..
cp widget/dist/price-drop-widget.*.min.js server/public/assets/
```

### 4. Start the Server

```bash
cd server
npm run dev
```

You should see:

```
🚀 Price Drop Notifier Server
================================
✅ Server: http://localhost:3000
📦 Assets: http://localhost:3000/assets/
🎨 Demo: http://localhost:3000/demo/
🔌 API: POST http://localhost:3000/subscribe-price-drop
================================
```

### 5. Test the Demo

Open in browser: **http://localhost:3000/demo/**

Try these test cases:

- `user@example.com` → Success
- `invalid-email` → Validation error
- `test@example.com` → Already subscribed
- Any email → 10% chance server error

---

## 🔧 Install Userscript (Optional)

### Install Tampermonkey

- **Chrome:** [Chrome Web Store](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
- **Firefox:** [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/)

### Add the Script

1. Click Tampermonkey icon → **Create a new script**
2. Delete everything in the editor
3. Copy contents from `/userscript/price-drop-injector.user.js`
4. Paste and **Save** (Ctrl+S)

### Test on E-commerce Sites

**Amazon:**

1. Visit any product page (e.g., search for "headphones")
2. Widget appears below product title
3. Enter email → Submit → Success!

**eBay:**

1. Visit any listing page
2. Widget appears below product title
3. Enter email → Submit → Success!

**Important:** Make sure server is running (`npm run dev` in server folder)

---

## 📦 Project Structure

```
price-drop-notifier/
├── widget/               # Widget source code
│   ├── src/
│   │   ├── widget.ts    # Main widget class
│   │   ├── api.ts       # API client with retry
│   │   ├── validator.ts # Email validation
│   │   ├── extractor.ts # Product data extraction
│   │   ├── styles.css   # Defensive CSS
│   │   ├── types.ts     # TypeScript interfaces
│   │   └── index.ts     # Entry point
│   ├── dist/            # Built bundles (4.3 KB gzipped)
│   ├── package.json
│   ├── tsconfig.json
│   └── rollup.config.js
│
├── server/              # Express backend
│   ├── src/
│   │   ├── index.ts     # Express app
│   │   ├── routes.ts    # API endpoints
│   │   ├── middleware.ts # Logging, delays, CORS
│   │   └── types.ts     # Type definitions
│   ├── public/assets/   # Widget bundles served here
│   ├── package.json
│   └── tsconfig.json
│
├── userscript/          # Tampermonkey userscript
│   └── price-drop-injector.user.js
│
├── demo/                # Demo page
│   ├── index.html       # CSP-strict HTML
│   ├── styles.css       # Demo styling
│   └── script.js        # Widget initialization
│
├── README.md            # This file
├── NOTES.md             # Cross-site compatibility notes
├── VIDEO_GUIDE.md       # Video demonstration guide
├── STATUS.md            # Project status & file locations
└── package.json         # Root workspace config
```

---

## 🎯 Features

### Widget

✅ Email validation (RFC 5322)
✅ Loading states with spinner animation
✅ Error handling (400/409/500)
✅ Timeout & retry logic (10s timeout, 1 retry)
✅ Defensive CSS (no conflicts with host sites)
✅ Responsive design (@media queries)
✅ No dependencies
✅ 4.3 KB gzipped (64% under 12 KB target!)

### Userscript

✅ Auto-detects Amazon & eBay product pages
✅ Extracts product name, price, URL
✅ Smart injection (tries multiple selectors)
✅ Layout shift prevention (reserves 80px height)
✅ Script injection with iframe fallback
✅ Remembers subscriptions (won't nag on revisit)

### Backend

✅ Realistic delays (0.8-2.8 seconds)
✅ Random errors for testing
✅ Color-coded request logging
✅ CORS for e-commerce domains
✅ Caching headers (7 days)
✅ CSP-strict demo page

---

## 🔌 API

**Endpoint:** `POST /subscribe-price-drop`

**Request:**

```json
{
  "email": "user@example.com",
  "product": {
    "name": "Product Name",
    "price": "$129.99",
    "url": "https://example.com/product"
  }
}
```

**Responses:**

```json
// Success (200)
{ "ok": true }

// Invalid email (400)
{ "ok": false, "error": "invalid_email" }

// Already subscribed (409)
{ "ok": false, "error": "already_subscribed" }

// Server error (500)
{ "ok": false, "error": "server_error" }
```

**Simulation Logic:**

- Emails starting with `test` → 409 (already_subscribed)
- 10% random chance → 500 (server_error)
- 10% random chance → 409 (already_subscribed)
- Otherwise → 200 (success)

---

## 🧪 Development

### Widget Development

```bash
cd widget

# Build once
npm run build

# Watch mode (rebuild on changes)
npm run watch
```

### Server Development

```bash
cd server

# Development mode (auto-restart)
npm run dev

# Production mode
npm start
```

### Check Bundle Size

```bash
cd widget
ls -lh dist/*.min.js
gzip -c dist/price-drop-widget.umd.min.js | wc -c
# Should output: 4300 (4.3 KB)
```

---

## 📊 Bundle Size Breakdown

| File | Unminified | Minified | Gzipped    |
| ---- | ---------- | -------- | ---------- |
| UMD  | 22 KB      | 12 KB    | **4.3 KB** |
| ESM  | 21 KB      | 12 KB    | **4.3 KB** |

**Target:** < 12 KB gzipped
**Actual:** 4.3 KB gzipped
**Improvement:** 64% under target! 🎉

---

## 🌐 Supported Sites

| Site       | Script Injection | Iframe Fallback | Notes                       |
| ---------- | ---------------- | --------------- | --------------------------- |
| Amazon     | ✅ Works         | ✅ Available    | Injects after product title |
| eBay       | ✅ Works         | ✅ Available    | Injects after product title |
| Noon       | ⚠️ Partial       | ✅ Available    | Selectors may need updating |
| AliExpress | ⚠️ Partial       | ✅ Available    | Selectors may need updating |

**Note:** Noon and AliExpress selectors are included but not fully tested. See `NOTES.md` for details.

---

## ⚠️ Known Issues & Solutions

### Issue 1: Widget Not Showing on Amazon/eBay

**Cause:** Ad blockers hiding anything from `localhost:3000`
**Solution:** Disable ad blocker or whitelist localhost:3000

### Issue 2: "No scripts running" in Tampermonkey

**Cause:** @match patterns don't match the URL
**Solution:** Script includes multiple patterns - should work on most URLs

### Issue 3: Server returns 404 for all routes

**Cause:** TypeScript files not compiled or wrong paths
**Solution:** Make sure you ran `npm run dev` in the server folder

### Issue 4: CSS not loading in widget

**Cause:** Browser cache or CSP blocking
**Solution:** Hard refresh (Ctrl+Shift+R) or check CSP headers

---

## 🚨 Troubleshooting

### Widget doesn't appear on Amazon

1. Check if server is running: `http://localhost:3000/demo/`
2. Open Console (F12) - look for `[PriceDropNotifier]` logs
3. Check Tampermonkey icon - is script running?
4. Disable ad blockers temporarily

### Server won't start

```bash
# Check if port 3000 is already in use
netstat -ano | findstr :3000  # Windows
lsof -i :3000                 # Mac/Linux

# Kill the process or use different port
# Edit server/src/index.ts and change PORT = 3000
```

### Widget CSS looks broken

```bash
# Make sure bundles are copied
ls server/public/assets/
# Should show: price-drop-widget.*.min.js files

# If missing, copy them:
cp widget/dist/price-drop-widget.*.min.js server/public/assets/
```

---

## 📝 Documentation

- **README.md** (this file) - Setup & usage
- **NOTES.md** - Cross-site compatibility, debugging journey, lessons learned
- **VIDEO_GUIDE.md** - 5-minute video demonstration script
- **STATUS.md** - Complete project status & file locations

---

## 🎬 Video Demonstration

See `VIDEO_GUIDE.md` for complete script and demonstration points.

**Key highlights to show:**

1. Demo page with validation and API testing
2. Bundle size verification (4.3 KB)
3. Userscript auto-injection on Amazon
4. Userscript auto-injection on eBay
5. Code walkthrough (widget.ts, styles.css, routes.ts)
6. Issues faced and solutions (NOTES.md)

---

## 🔮 Future Improvements

- [ ] Add more e-commerce sites (Walmart, Target, Best Buy, Newegg)
- [ ] Actual email sending (SendGrid, AWS SES)
- [ ] Database for storing subscriptions (PostgreSQL, MongoDB)
- [ ] Price history tracking with cron jobs
- [ ] Chrome/Firefox extension version
- [ ] Better currency parsing (USD, EUR, GBP, etc.)
- [ ] Price drop percentage threshold
- [ ] Unsubscribe functionality
- [ ] User dashboard to manage subscriptions
- [ ] GDPR compliance for email storage

---

## 📄 License

MIT

---

## 👤 Author

Ahmed - Frontend Developer

**Tech Stack:**

- TypeScript
- Vanilla JavaScript (no frameworks!)
- Pure CSS (no Tailwind, Bootstrap, etc.)
- Rollup (bundler)
- Express (backend)
- Tampermonkey (userscript runtime)

---

## 🙏 Acknowledgments

- Built as a technical assessment/portfolio project
- Zero frameworks challenge accepted and completed
- 4.3 KB bundle size achieved (64% under 12 KB target)
- Cross-site compatibility tested on Amazon and eBay
