# Firebase Setup Guide

Firebase is used for storing user data, events, study groups, and other off-chain information. While the app can work in a limited mode without Firebase, full functionality requires it.

## Quick Setup (5 minutes)

### Option 1: Use Firebase (Recommended for Full Features)

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add project"
   - Enter project name (e.g., "CampusChain")
   - Disable Google Analytics (optional)
   - Click "Create project"

2. **Enable Firestore Database**
   - In Firebase Console, go to "Build" → "Firestore Database"
   - Click "Create database"
   - Select "Start in test mode" (for development)
   - Choose a location (closest to you)
   - Click "Enable"

3. **Get Service Account Key**
   - Go to Project Settings (gear icon) → "Service accounts"
   - Click "Generate new private key"
   - A JSON file will download
   - **DO NOT commit this file to git!**

4. **Add to .env file**
   
   **Method A: As JSON string (Recommended)**
   ```bash
   # Open the downloaded JSON file and copy its entire contents
   # Then in .env, add:
   FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"your-project-id",...}
   ```
   
   **Method B: As file path**
   ```bash
   # Place the JSON file in your project root (or a secure location)
   # Then in .env:
   FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-service-account.json
   ```

5. **Update server code** (if using file path method):
   ```javascript
   // In server/index.js, replace:
   const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT 
     ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
     : null;
   
   // With:
   const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT 
     ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
     : process.env.FIREBASE_SERVICE_ACCOUNT_PATH
     ? require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH)
     : null;
   ```

6. **Restart Server**
   ```bash
   npm run server
   ```

7. **Verify Setup**
   - Check server console for: `✅ Firebase initialized successfully`
   - Or visit: `http://localhost:5000/api/debug/firebase`

### Option 2: Test Without Firebase (Limited Features)

The app now works without Firebase for basic testing:
- ✅ SBT registration (stored in memory)
- ✅ Basic features
- ❌ Data lost on server restart
- ❌ No persistent storage
- ❌ Limited event/DAO features

**No setup needed** - just start the server. You'll see:
```
⚠️ FIREBASE_SERVICE_ACCOUNT not set - database features will be disabled
⚠️ Firebase not configured - using in-memory storage
```

## Troubleshooting

### "Database not available" Error

**Solution**: Set up Firebase (see Option 1 above) or the app will use in-memory storage.

### "Firebase initialization error"

**Common causes:**
1. **Invalid JSON format**
   - Make sure the JSON string is properly escaped in .env
   - No extra quotes or line breaks
   - Use single quotes around the JSON if needed

2. **Missing fields in service account**
   - Ensure all required fields are present
   - Re-download the service account key if needed

3. **Wrong project**
   - Verify the service account matches your Firebase project

### Test Firebase Connection

```bash
# Check if Firebase is initialized
curl http://localhost:5000/api/debug/firebase

# Should return:
{
  "firebaseInitialized": true,
  "dbAvailable": true,
  "hasServiceAccount": true
}
```

### Firestore Security Rules (Development)

For development, use these rules in Firestore:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write for development (restrict in production!)
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2025, 12, 31);
    }
  }
}
```

**⚠️ Important**: These rules allow anyone to read/write. For production, implement proper authentication rules.

## Production Setup

For production, you should:

1. **Set up proper Firestore security rules**
2. **Use environment-specific service accounts**
3. **Enable Firebase Authentication** (if needed)
4. **Set up proper indexes** for queries
5. **Enable backups**

## Data Structure

The app uses these Firestore collections:

- `users/{address}` - User profiles and SBT data
- `events/{eventId}` - Event information
- `attendance/{eventId_address}` - Attendance records
- `studyGroups/{groupId}` - Study group data
- `daoProposals/{proposalId}` - DAO proposals and votes
- `chats/{groupId}/messages/{messageId}` - Chat messages

## Alternative: Use Local JSON File

For simple testing without Firebase, you could modify the server to use a local JSON file:

```javascript
// Simple file-based storage (not recommended for production)
const fs = require('fs');
const DATA_FILE = './data.json';

function loadData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return { users: {} };
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}
```

But Firebase is recommended for proper data persistence and real-time features.

