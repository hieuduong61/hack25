# HTML Reader & Calendar Sync

A Chrome extension integrated with a Flask backend that reads HTML content from web pages, sends it to a backend server, and integrates with Google Calendar. The extension includes Google OAuth authentication for Gmail login and full access to Google Calendar.

## Project Structure

```
hack25/
├── chrome-extension/          # Chrome Extension
│   ├── manifest.json          # Extension manifest (Manifest V3)
│   ├── popup/                 # Extension popup UI
│   │   ├── popup.html
│   │   ├── popup.js
│   │   └── popup.css
│   ├── background/            # Background service worker
│   │   └── service-worker.js
│   ├── content/               # Content scripts
│   │   └── content-script.js
│   ├── auth/                  # Google OAuth authentication
│   │   └── auth.js
│   ├── calendar/              # Google Calendar integration
│   │   └── calendar.js
│   ├── utils/                 # Utility functions
│   │   └── api.js
│   ├── options/               # Settings page
│   │   ├── options.html
│   │   ├── options.js
│   │   └── options.css
│   └── icons/                 # Extension icons
│
├── backend/                   # Flask Backend
│   ├── app.py                 # Main Flask application
│   ├── config.py              # Configuration settings
│   ├── requirements.txt       # Python dependencies
│   ├── routes/                # API routes
│   │   ├── __init__.py
│   │   └── html_routes.py
│   ├── models/                # Data models
│   │   └── __init__.py
│   └── utils/                 # Utility functions
│       └── __init__.py
│
├── .env.example               # Environment variables template
└── README.md                  # This file
```

## Features

### Chrome Extension
- ✅ Read HTML content from any webpage
- ✅ Google OAuth authentication (Gmail login)
- ✅ Google Calendar integration
- ✅ Modern, responsive UI
- ✅ Customizable settings
- ✅ Keyboard shortcuts (Ctrl+Shift+H)
- ✅ Context menu integration
- ✅ Local storage for history

### Flask Backend
- ✅ RESTful API for receiving HTML data
- ✅ JSON-based storage system
- ✅ Search and filter capabilities
- ✅ Statistics and analytics
- ✅ CORS support for Chrome extension
- ✅ Health check endpoints
- ✅ Error handling and logging

## Prerequisites

- Python 3.8 or higher
- Google Chrome browser
- Google Cloud Console account (for OAuth credentials)

## Setup Instructions

### 1. Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - Google Calendar API
   - Google People API (for user info)
4. Create OAuth 2.0 credentials:
   - Go to "Credentials" → "Create Credentials" → "OAuth client ID"
   - Choose "Chrome App" as application type
   - Note down your Client ID
5. Add authorized scopes:
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/userinfo.profile`
   - `https://www.googleapis.com/auth/calendar`
   - `https://www.googleapis.com/auth/calendar.events`

### 2. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   - Windows:
     ```bash
     venv\Scripts\activate
     ```
   - macOS/Linux:
     ```bash
     source venv/bin/activate
     ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Create a `.env` file (copy from `.env.example`):
   ```bash
   cp ../.env.example .env
   ```

6. Run the Flask server:
   ```bash
   python app.py
   ```

   The server will start at `http://localhost:5000`

### 3. Chrome Extension Setup

1. Update the manifest.json with your Google OAuth Client ID:
   ```json
   "oauth2": {
     "client_id": "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com",
     ...
   }
   ```

2. Load the extension in Chrome:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the `chrome-extension` folder

3. The extension icon should appear in your toolbar

### 4. Using the Extension

1. Click the extension icon
2. Sign in with your Google account
3. Grant necessary permissions
4. Click "Read Current Page" to capture HTML
5. The HTML will be sent to the Flask backend
6. Access Google Calendar features through the Calendar button

## Configuration

### Backend Configuration

Edit `backend/.env` or set environment variables:

```bash
FLASK_HOST=0.0.0.0
FLASK_PORT=5000
FLASK_DEBUG=True
SECRET_KEY=your-secret-key
STORAGE_TYPE=json
```

### Extension Configuration

Access settings by:
1. Click the extension icon
2. Click "Settings" at the bottom
3. Configure:
   - Backend URL
   - HTML reading options
   - Calendar integration settings

## API Endpoints

### Health & Status
- `GET /api/health` - Health check
- `GET /api/status` - Server status

### HTML Operations
- `POST /api/html` - Receive HTML content
- `GET /api/html/history` - Get HTML history (paginated)
- `GET /api/html/<id>` - Get specific HTML entry
- `DELETE /api/html/<id>` - Delete HTML entry
- `GET /api/html/search?q=query` - Search HTML entries
- `GET /api/html/stats` - Get statistics
- `DELETE /api/html/clear` - Clear all data

## Development

### Backend Development

```bash
cd backend
python app.py
```

### Testing the API

Using curl:
```bash
# Health check
curl http://localhost:5000/api/health

# Send HTML data
curl -X POST http://localhost:5000/api/html \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com",
    "title": "Example",
    "html": "<html>...</html>",
    "timestamp": "2024-01-01T00:00:00Z"
  }'

# Get history
curl http://localhost:5000/api/html/history?limit=10&offset=0
```

## Security Considerations

1. **OAuth Credentials**: Never commit your Google Client ID/Secret to version control
2. **Backend Security**: Use strong SECRET_KEY in production
3. **CORS**: Configure CORS appropriately for production
4. **HTTPS**: Use HTTPS in production for both backend and extension
5. **Data Storage**: Consider encrypting sensitive HTML content

## Keyboard Shortcuts

- `Ctrl+Shift+H` - Read and send current page HTML

## Troubleshooting

### Extension Issues

1. **Sign-in fails**:
   - Verify OAuth Client ID in manifest.json
   - Check that APIs are enabled in Google Cloud Console
   - Clear extension storage: `chrome://extensions/` → Extension details → Clear storage

2. **Backend connection fails**:
   - Check backend URL in extension settings
   - Ensure Flask server is running
   - Check browser console for CORS errors

### Backend Issues

1. **Server won't start**:
   - Check if port 5000 is available
   - Verify all dependencies are installed
   - Check `.env` file configuration

2. **CORS errors**:
   - Verify CORS settings in `app.py`
   - Check if extension origin is allowed

## Production Deployment

### Backend Deployment

Using Gunicorn:
```bash
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Environment Variables for Production

```bash
FLASK_ENV=production
FLASK_DEBUG=False
SECRET_KEY=strong-random-secret-key
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is provided as-is for educational and development purposes.

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review browser console logs
3. Check Flask server logs
4. Verify API endpoint responses

## Future Enhancements

- [ ] Database integration (PostgreSQL/MySQL)
- [ ] User authentication for backend
- [ ] HTML analysis and processing
- [ ] Export functionality (PDF, Markdown)
- [ ] Advanced calendar event creation
- [ ] Batch operations
- [ ] Webhook support
- [ ] Real-time notifications
