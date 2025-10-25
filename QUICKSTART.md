# Quick Start Guide

Get up and running with HTML Reader & Calendar Sync in 5 minutes!

## Step 1: Get Google OAuth Credentials (5 minutes)

1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or use existing)
3. Enable APIs:
   - Click "Enable APIs and Services"
   - Search and enable "Google Calendar API"
   - Search and enable "Google People API"
4. Create credentials:
   - Go to "Credentials" → "Create Credentials" → "OAuth client ID"
   - Choose "Chrome App"
   - Copy your Client ID (looks like: `xxxxx.apps.googleusercontent.com`)

## Step 2: Configure the Extension (1 minute)

1. Open `chrome-extension/manifest.json`
2. Find the `"oauth2"` section
3. Replace `YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com` with your actual Client ID
4. Save the file

## Step 3: Start the Backend (2 minutes)

**On macOS/Linux:**
```bash
cd backend
./run.sh
```

**On Windows:**
```cmd
cd backend
run.bat
```

**Or manually:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

The backend should now be running at `http://localhost:5000`

## Step 4: Load the Extension (1 minute)

1. Open Chrome browser
2. Go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Navigate to and select the `chrome-extension` folder
6. The extension icon should appear in your toolbar

## Step 5: Test It Out! (1 minute)

1. Click the extension icon
2. Click "Sign in with Google"
3. Grant the requested permissions
4. Navigate to any webpage
5. Click the extension icon again
6. Click "Read Current Page"
7. Success! The HTML is now stored in your backend

## Verify Backend is Working

Open your browser and visit: `http://localhost:5000/api/health`

You should see:
```json
{
  "status": "healthy",
  "timestamp": "..."
}
```

## Common Issues

### Extension won't load
- Make sure you selected the `chrome-extension` folder, not the root folder
- Check Chrome DevTools console for errors

### Sign-in fails
- Verify you entered the correct Client ID in manifest.json
- Ensure APIs are enabled in Google Cloud Console
- Check that scopes are configured correctly

### Backend won't start
- Make sure Python 3.8+ is installed: `python --version`
- Check if port 5000 is available
- Try using a different port by setting `FLASK_PORT=5001` in `.env`

### Can't connect to backend
- Ensure backend is running (check terminal output)
- Visit `http://localhost:5000` in your browser
- Check extension settings (click extension → Settings) and verify backend URL

## What's Next?

- Explore the Settings page (click extension icon → Settings)
- Try the keyboard shortcut: `Ctrl+Shift+H` to read HTML
- Right-click on a page → "Read and Send HTML to Backend"
- Check out the Calendar integration features
- View stored data: `http://localhost:5000/api/html/history`

## Getting Help

1. Check the main README.md for detailed documentation
2. Review the API endpoints: `http://localhost:5000/api/status`
3. Check browser console for errors (F12)
4. Check backend logs in terminal

Happy coding! 🚀
