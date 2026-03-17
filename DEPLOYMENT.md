# Deployment Guide - Render

This guide will help you deploy your onboarding-bot to Render (a free PaaS platform).

## Prerequisites
- GitHub account (to host your code)
- Render account (free at https://render.com)
- Your Gemini API Key

## Step-by-Step Deployment

### 1. Push Code to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/onboarding-bot.git
git push -u origin main
```

### 2. Create a Render Account
- Visit https://render.com and sign up
- Connect your GitHub account

### 3. Deploy Your App

#### Option A: Using Render Dashboard (Easiest)
1. Go to https://dashboard.render.com
2. Click "New +" → "Web Service"
3. Select your GitHub repository
4. Configure:
   - **Name**: `onboarding-bot`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Plan**: Free (or Paid if you want better performance)
5. Click "Create Web Service"

#### Option B: Using render.yaml (Automatic)
1. Your `render.yaml` is already configured
2. Push to GitHub
3. In Render Dashboard, create a new Web Service from your repo
4. Render will auto-detect the `render.yaml` configuration

### 4. Add Environment Variable
1. In your Render service dashboard, go to "Environment"
2. Click "Add Environment Variable"
3. Add your Gemini API Key:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: Your actual Gemini API Key
4. Save

### 5. Deploy & Access
- Render will automatically build and deploy your app
- Your app will be available at: `https://onboarding-bot.onrender.com` (or your custom domain)
- Check the "Logs" tab for any build/runtime errors

## Troubleshooting

### Build Fails or App Crashes
1. Check the **Logs** tab in Render dashboard
2. Common issues:
   - Missing dependencies → Add to `requirements.txt`
   - PORT not set → Already handled in updated `main.py`
   - API key missing → Add to Environment variables

### Cold Start (App takes time to respond)
- Free tier on Render has ~15-30 second cold start time
- Upgrade to a paid plan for instant responses

### Environment Variables Not Working
1. Redeploy after adding env vars (Manual deploy button in dashboard)
2. Or push a new commit to trigger auto-deploy

## Local Testing Before Deployment
```bash
# Test locally
python run_app.py

# Or manually:
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

## Additional Resources
- [Render Documentation](https://render.com/docs)
- [FastAPI on Render](https://render.com/docs/deploy-fastapi)

---

Once deployed, share your app URL with users and they can access it directly!
