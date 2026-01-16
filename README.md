# iShowPagespeed Backend API

Secure backend server for iShowPagespeed that proxies Google PageSpeed and CrUX API calls while keeping API keys private.

## Project Structure

This is a **separate repository** from the frontend. The frontend (`iShowPagespeed`) is deployed to GitHub Pages, while this backend is deployed to Render.

```
iShowPagespeed-backend/     (This folder - Backend repo)
├── server.js               (Express server)
├── package.json            (Backend dependencies only)
├── .env                    (API keys - NOT committed)
├── .env.example            (Template)
├── .gitignore              (Protect .env)
└── README.md               (This file)
```

## Quick Start - Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
Copy `.env.example` to `.env` and add your Google API keys:
```bash
cp .env.example .env
```

Then edit `.env` and add:
- `PAGESPEED_API_KEY` - Get from [Google Cloud Console](https://console.cloud.google.com/apis/library/pagespeedonline.googleapis.com)
- `CRUX_API_KEY` - Get from [Google Cloud Console](https://console.cloud.google.com/apis/library/chromeuxreport.googleapis.com)

### 3. Start Backend Server
```bash
npm start
```

Server runs on `http://localhost:3001`

### 4. Test Health Endpoint
```bash
curl http://localhost:3001/health
```

Response:
```json
{"status":"OK","message":"Backend server is running"}
```

## API Endpoints

### POST `/api/pagespeed`
PageSpeed Insights API proxy.

**Request:**
```json
{
  "url": "https://example.com",
  "strategy": "mobile" // or "desktop"
}
```

**Example:**
```bash
curl -X POST http://localhost:3001/api/pagespeed \
  -H "Content-Type: application/json" \
  -d '{"url":"https://google.com","strategy":"mobile"}'
```

### POST `/api/crux`
Chrome UX Report API proxy.

**Request:**
```json
{
  "url": "https://example.com",           // or "origin"
  "formFactor": "PHONE",                  // "PHONE", "DESKTOP", "TABLET"
  "metrics": ["largest_contentful_paint", "cumulative_layout_shift", "interaction_to_next_paint"]
}
```

**Example:**
```bash
curl -X POST http://localhost:3001/api/crux \
  -H "Content-Type: application/json" \
  -d '{"url":"https://google.com","formFactor":"PHONE"}'
```

### GET `/health`
Health check endpoint.

```bash
curl http://localhost:3001/health
```

## Deployment to Render

### Prerequisites
- Render.com account (free tier available)
- GitHub repository with this backend code
- Your Google API keys

### Step 1: Push to GitHub

Create a new GitHub repository for the backend (e.g., `iShowPagespeed-backend`):

```bash
git init
git add .
git commit -m "Initial backend setup"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/iShowPagespeed-backend.git
git push -u origin main
```

### Step 2: Create Render Web Service

1. Go to [render.com](https://render.com)
2. Sign up/Log in with GitHub
3. Click **New +** → **Web Service**
4. Select your `iShowPagespeed-backend` GitHub repository
5. Configure:
   - **Name**: `ishowpagespeed-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: `Free`

### Step 3: Add Environment Variables

In Render dashboard:
1. Go to your Web Service
2. Click **Environment**
3. Add these variables:
   ```
   PAGESPEED_API_KEY = [Your PageSpeed API Key]
   CRUX_API_KEY = [Your CrUX API Key]
   NODE_ENV = production
   PORT = 3001
   ```
4. Click **Save**

### Step 4: Deploy

Click **Deploy** and wait 2-3 minutes.

Once deployed, you'll get a URL like:
```
https://ishowpagespeed-backend.onrender.com
```

### Step 5: Update Frontend

In the frontend repository (`iShowPagespeed`), update `.env`:

```
VITE_BACKEND_URL=https://ishowpagespeed-backend.onrender.com
```

Then rebuild and deploy frontend:
```bash
npm run build
npm run deploy
```

## Testing Deployment

Test your deployed backend:

```bash
curl https://ishowpagespeed-backend.onrender.com/health
```

## Important Notes

### Security
- ✅ API keys stored in environment variables (Render only)
- ✅ API keys NOT in source code or GitHub
- ✅ Frontend can safely call backend API
- ⚠️ Never commit `.env` file

### Cold Start Behavior
- Render free tier spins down after 15 minutes of inactivity
- First request after inactivity: 10-15 seconds delay
- Subsequent requests: Fast
- This is acceptable for this app's use case

### Monitoring
- Check Render logs: Dashboard → Web Service → Logs
- Monitor API quota usage on Google Cloud Console

## Folder Structure Explanation

### Why Separate Repos?
- **Frontend** (`iShowPagespeed`) → GitHub Pages (static site)
- **Backend** (`iShowPagespeed-backend`) → Render (Node.js server)
- **Benefits**: Independent deployment, easy scaling, secure API keys

### Deployment Flow
```
Frontend (GitHub Pages)
    ↓
    → Backend (Render)
        ↓
        → Google APIs
```

## Troubleshooting

### Backend won't deploy
- Check build logs in Render
- Verify `package.json` and `server.js` exist
- Ensure Node.js version matches (`>=18`)

### API calls fail
- Check environment variables in Render
- Verify API keys are valid
- Check Render logs for errors

### CORS errors
- Backend has CORS enabled
- Check frontend is calling correct backend URL
- Verify `VITE_BACKEND_URL` in frontend `.env`

## Contact

For issues or questions, check:
- Frontend repo: [iShowPagespeed](https://github.com/saikiranreddy2000/Ishowpagespeed)
- Backend repo: [iShowPagespeed-backend](https://github.com/saikiranreddy2000/iShowPagespeed-backend)

## License

MIT
