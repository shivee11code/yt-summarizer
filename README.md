# SummarAI — YouTube AI Summarizer
### Final Year Project | Built with Claude API · FastAPI · React · Vite

---

## What This Project Does

Paste any YouTube URL and get:
- **Smart Summary** (short / medium / deep-dive)
- **Auto Chapters** with timestamps
- **Quiz Generator** — 3 MCQs with explanations
- **Chat with Video** — ask questions about the content
- **Sentiment Analysis** — tone, score, difficulty level
- **Multi-language Translation** — 10+ languages

---

## Project Structure

```
yt-summarizer/
├── backend/
│   ├── main.py              ← FastAPI app (all AI logic here)
│   ├── requirements.txt
│   ├── .env.example
│   └── Procfile             ← for Railway deployment
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx          ← root component + routing
│   │   ├── App.css          ← global styles + design tokens
│   │   ├── pages/
│   │   │   ├── Home.jsx     ← URL input + options
│   │   │   ├── Home.css
│   │   │   ├── Results.jsx  ← 5-tab results dashboard
│   │   │   └── Results.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── vercel.json          ← Vercel deployment config
│   └── .env.example
│
└── .github/
    └── workflows/
        └── ci-cd.yml        ← GitHub Actions pipeline
```

---

## Step 1 — Get Your API Key

1. Go to https://console.anthropic.com
2. Click **API Keys** → **Create Key**
3. Copy the key (starts with `sk-ant-...`)

---

## Step 2 — Run the Backend

```bash
# Navigate to backend folder
cd backend

# Create virtual environment
python -m venv venv

# Activate it
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install packages
pip install -r requirements.txt

# Create your .env file
cp .env.example .env
# Now open .env and paste your API key:
# ANTHROPIC_API_KEY=sk-ant-...

# Run the server
uvicorn main:app --reload --port 8000
```

✅ Backend is live at: http://localhost:8000
✅ API docs at: http://localhost:8000/docs

---

## Step 3 — Run the Frontend

Open a NEW terminal tab:

```bash
# Navigate to frontend folder
cd frontend

# Install packages
npm install

# Create .env file
cp .env.example .env
# .env already has: VITE_API_URL=http://localhost:8000

# Run dev server
npm run dev
```

✅ Frontend is live at: http://localhost:5173

---

## Step 4 — Push to GitHub

```bash
# Go to github.com → New Repository
# Name it: yt-summarizer
# Keep it Public, don't add README

# Back in your terminal, from the yt-summarizer/ folder:
git init
git add .
git commit -m "feat: initial commit — YouTube AI Summarizer"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/yt-summarizer.git
git push -u origin main
```

---

## Step 5 — Deploy Backend on Railway

1. Go to https://railway.app → **New Project**
2. Click **Deploy from GitHub repo** → select your repo
3. Set **Root Directory** to `backend`
4. Under **Variables**, add:
   ```
   ANTHROPIC_API_KEY = sk-ant-your-key-here
   ```
5. Railway auto-detects the `Procfile` and deploys
6. Copy your Railway URL (e.g. `https://yt-summarizer-production.up.railway.app`)

---

## Step 6 — Deploy Frontend on Vercel

1. Go to https://vercel.com → **Add New Project**
2. Import your GitHub repo
3. Set **Root Directory** to `frontend`
4. Under **Environment Variables**, add:
   ```
   VITE_API_URL = https://your-railway-url.up.railway.app
   ```
5. Click **Deploy**

✅ Your app is live! Share the Vercel URL.

---

## Step 7 — Set Up GitHub Actions (Auto Deploy)

Add these secrets to GitHub:
**Settings → Secrets and variables → Actions → New repository secret**

```
VITE_API_URL       = your Railway backend URL
VERCEL_TOKEN       = from vercel.com/account/tokens
VERCEL_ORG_ID      = from .vercel/project.json after first deploy
VERCEL_PROJECT_ID  = from .vercel/project.json after first deploy
```

Now every `git push` to `main` automatically:
- Runs backend syntax check
- Builds the React frontend
- Deploys to Vercel

---

## AI Tools Used in This Project

| Tool | Purpose | How You Used It |
|------|---------|----------------|
| **Claude (this chat)** | Wrote all backend + frontend code | Described the project, got complete code |
| **v0.dev** | Alternative UI generation | Paste a prompt, get React components |
| **Cursor AI** | Code editor with AI | Open the project, use Cmd+K to ask questions |
| **GitHub Copilot** | Autocomplete in VS Code | Suggests next lines as you type |
| **Vercel** | Frontend deployment | 1-click deploy from GitHub |
| **Railway** | Backend deployment | Auto-detects Python + Procfile |
| **GitHub Actions** | CI/CD pipeline | Auto-test and deploy on push |

---

## Extending the Project (More Features)

These will make your viva/presentation stronger:

1. **User accounts** — add Supabase auth (email login, save history)
2. **PDF export** — generate a summary PDF with jsPDF
3. **Playlist mode** — summarize all videos in a YouTube playlist
4. **Speech output** — read summary aloud using Web Speech API
5. **Browser extension** — add a "Summarize" button to YouTube itself

---

## Troubleshooting

**"Transcript not available"** — Some videos disable transcripts. Try a different video.

**CORS error in browser** — Make sure the backend is running and `VITE_API_URL` is correct in `.env`.

**API key error** — Double-check `.env` has no extra spaces around the key.

**Port already in use** — Run `uvicorn main:app --reload --port 8001` and update `.env`.
