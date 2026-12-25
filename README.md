# XGrab — X/Twitter Media Downloader

A modern, glassmorphism-styled web app for downloading videos, images, and audio from X (Twitter) posts. Deployable on Netlify in one click.

## Features

- 🎬 Download tweets with **videos** (multiple quality options)
- 🖼️ Extract **images** from tweets
- 🎵 Save **audio** from tweets
- 🎵 **Video to Audio** — Convert video tweets to MP3 audio files
- ✨ Modern dark UI with glassmorphism & gradient effects
- 📱 Fully responsive — works on mobile & desktop
- 🔒 No tracking, no login required
- 🚀 One-click Netlify deployment

## Tech Stack

- **Frontend:** Vanilla HTML/CSS/JS + Tailwind CSS (CDN)
- **Audio Conversion:** FFmpeg.wasm (runs client-side in browser)
- **Backend:** Netlify Serverless Functions (Node.js)
- **Styling:** Custom glassmorphism + animated mesh gradient background
- **Deployment:** Netlify (free tier)

## Local Development

```bash
cd twitter-downloader
npm install
netlify dev
```

Open `http://localhost:8888` in your browser.

## Deploy to Netlify

### Option 1: One-Click Deploy

1. Push this repo to GitHub
2. Go to [netlify.com](https://netlify.com) → "Add new site" → "Import from Git"
3. Select your repo → Deploy!

**Netlify config:**
- Build command: `echo "Skipping build for static site"`
- Publish directory: `public`

### Option 2: Netlify CLI

```bash
netlify login
netlify sites:create
netlify deploy --prod
```

## How It Works

1. User pastes a tweet URL (e.g., `https://x.com/user/status/12345`)
2. Frontend calls the Netlify serverless function `/api/fetch`
3. The function fetches media metadata from a third-party API
4. Results are displayed with download buttons (videos get a quality picker)
5. Download fetches the file straight from twimg in the browser and saves it; if that fails it goes through `/.netlify/functions/download` (twimg hosts only), and finally opens the media in a new tab
6. Extract Audio loads FFmpeg.wasm on first use and converts the smallest video variant to MP3 in the browser

## Project Structure

```
twitter-downloader/
├── public/
│   └── index.html          # Main UI (single-page app)
├── netlify/
│   └── functions/
│       ├── fetch.js        # Fetches tweet data from FxTwitter
│       └── download.js     # Fallback media proxy (twimg hosts only)
├── netlify.toml            # Netlify routing & headers config
├── package.json
└── README.md
```

## Notes

- **Backend dependency:** This project uses the public FxTwitter API (`api.fxtwitter.com`) for extracting tweet media. If the API changes or becomes unavailable, update `netlify/functions/fetch.js`.
- **Direct download:** twimg serves media with CORS headers, so the browser downloads the bytes itself and saves them with a proper filename (`x_<tweet id>.mp4`). Netlify functions cap responses at about 6 MB, so the proxy only handles small files and redirects larger ones.
- **Rate limiting:** No rate limiting is implemented on the serverless function. For production use, add a throttle layer (e.g., Netlify's built-in rate limiting or a caching layer).
- **Usage:** Use responsibly and respect X/Twitter's Terms of Service.

## License

MIT
