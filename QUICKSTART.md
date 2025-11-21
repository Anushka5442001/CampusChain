# Quick Start Guide

## Prerequisites Checklist

- [ ] Node.js 18+ installed
- [ ] MetaMask browser extension installed
- [ ] Firebase project created
- [ ] Google Gemini API key obtained

## Step-by-Step Setup

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### 2. Configure Environment

1. Copy `env.example` to `.env`:
```bash
cp env.example .env
```

2. Edit `.env` and fill in:
   - `GEMINI_API_KEY`: Get from [Google AI Studio](https://makersuite.google.com/app/apikey)
   - `JWT_SECRET`: Generate a random secret string
   - `FIREBASE_SERVICE_ACCOUNT`: JSON string from Firebase Console → Project Settings → Service Accounts

### 3. Set Up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing
3. Enable Firestore Database
4. Go to Project Settings → Service Accounts
5. Generate new private key
6. Copy the JSON content and paste as `FIREBASE_SERVICE_ACCOUNT` in `.env`

### 4. Deploy Smart Contracts (Optional for Testing)

```bash
# Compile contracts
npx hardhat compile

# Deploy to Flow EVM Testnet
# Make sure PRIVATE_KEY is set in .env
npx hardhat run scripts/deploy.js --network flowTestnet
```

After deployment, update contract addresses in `.env`.

### 5. Add Flow EVM Testnet to MetaMask

1. Open MetaMask
2. Go to Settings → Networks → Add Network
3. Enter:
   - Network Name: Flow EVM Testnet
   - RPC URL: https://evm-testnet.flowverse.co
   - Chain ID: 545
   - Currency Symbol: FLOW
   - Block Explorer: https://evm-testnet.flowverse.co

### 6. Start the Application

```bash
# Development mode (runs both server and client)
npm run dev
```

Or run separately:
```bash
# Terminal 1: Backend
npm run server

# Terminal 2: Frontend
npm run client
```

### 7. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Testing Without Contracts

The application works in mock mode without deployed contracts. Features that require contracts will show appropriate messages.

## Common Issues

### MetaMask Connection Issues
- Make sure Flow EVM Testnet is added
- Check that MetaMask is unlocked
- Try refreshing the page

### Firebase Errors
- Verify `FIREBASE_SERVICE_ACCOUNT` is valid JSON
- Check Firestore is enabled in Firebase Console
- Ensure service account has proper permissions

### Gemini API Errors
- Verify API key is correct
- Check API quota/limits
- Ensure billing is enabled (if required)

## Next Steps

1. Connect your wallet
2. Explore the features
3. Check the README.md for detailed documentation

