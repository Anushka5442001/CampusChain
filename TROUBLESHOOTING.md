# Troubleshooting Guide

## Common Issues and Solutions

### 1. AI Chat 500 Error

**Error**: `api/ai/chat:1 Failed to load resource: the server responded with a status of 500`

**Possible Causes & Solutions**:

#### a) Missing or Invalid Gemini API Key
- **Check**: Verify `GEMINI_API_KEY` is set in your `.env` file
- **Solution**: 
  1. Get API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
  2. Add to `.env`: `GEMINI_API_KEY=your_key_here`
  3. Restart the server

#### b) API Key Not Configured
- **Error Message**: "AI service unavailable - GEMINI_API_KEY not configured"
- **Solution**: Set the API key in `.env` file and restart server

#### c) API Quota Exceeded
- **Error Message**: "API quota exceeded"
- **Solution**: 
  - Check your Gemini API usage limits
  - Wait for quota reset or upgrade your plan
  - Verify billing is enabled in Google Cloud Console

#### d) Invalid API Key Format
- **Error Message**: "Invalid API key"
- **Solution**: 
  - Ensure the key doesn't have quotes or extra spaces
  - Format: `GEMINI_API_KEY=AIzaSy...` (no quotes needed)

### 2. Firebase Connection Issues

**Error**: Firebase initialization errors

**Solutions**:
- Verify `FIREBASE_SERVICE_ACCOUNT` is valid JSON
- Check that Firestore is enabled in Firebase Console
- Ensure service account has proper permissions
- The app will work in mock mode if Firebase is not configured

### 3. MetaMask Connection Issues

**Error**: Cannot connect wallet

**Solutions**:
- Ensure MetaMask is installed and unlocked
- Add Flow EVM Testnet to MetaMask:
  - Network Name: Flow EVM Testnet
  - RPC URL: https://evm-testnet.flowverse.co
  - Chain ID: 545
  - Currency Symbol: FLOW
- Refresh the page after adding network

### 4. Contract Interaction Errors

**Error**: Contract calls failing

**Solutions**:
- Verify contracts are deployed
- Check contract addresses in `.env` match deployed addresses
- Ensure you're on the correct network (Flow EVM Testnet)
- Check that you have testnet FLOW tokens for gas

### 5. Port Already in Use

**Error**: `EADDRINUSE: address already in use :::5000`

**Solutions**:
- Change `PORT` in `.env` to a different port (e.g., `5001`)
- Or kill the process using the port:
  ```bash
  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  
  # Mac/Linux
  lsof -ti:5000 | xargs kill
  ```

### 6. Module Not Found Errors

**Error**: `Cannot find module '...'`

**Solutions**:
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# For client
cd client
rm -rf node_modules package-lock.json
npm install
cd ..
```

### 7. CORS Errors

**Error**: CORS policy blocking requests

**Solutions**:
- Ensure backend is running on port 5000
- Check `vite.config.js` proxy configuration
- Verify frontend is accessing via `http://localhost:3000`

### 8. QR Code Not Generating

**Error**: QR code not appearing on event page

**Solutions**:
- Check browser console for errors
- Verify event ID is valid
- Ensure user has SBT (Student ID)
- Check server logs for QR generation errors

### 9. PDF Generation Failing

**Error**: Resume PDF not downloading

**Solutions**:
- Check browser console for errors
- Ensure `jspdf` and `html2canvas` are installed
- Try a different browser
- Check browser popup blocker settings

## Debugging Tips

### Check Server Logs
```bash
# Server should show initialization messages
✅ Gemini AI initialized successfully
🚀 Server running on port 5000
```

### Check Browser Console
- Open Developer Tools (F12)
- Check Console tab for errors
- Check Network tab for failed requests

### Test API Endpoints Directly
```bash
# Test AI endpoint
curl -X POST http://localhost:5000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello"}'
```

### Verify Environment Variables
```bash
# Check if variables are loaded
node -e "require('dotenv').config(); console.log(process.env.GEMINI_API_KEY ? 'Set' : 'Not set')"
```

## Getting Help

1. Check server console for detailed error messages
2. Check browser console for frontend errors
3. Verify all environment variables are set correctly
4. Ensure all dependencies are installed
5. Check that services (Firebase, Gemini) are accessible

## Quick Health Check

Run these checks to verify setup:

```bash
# 1. Check Node version (should be 18+)
node --version

# 2. Check if dependencies are installed
ls node_modules

# 3. Check if .env exists
ls .env

# 4. Test server starts
npm run server
```

