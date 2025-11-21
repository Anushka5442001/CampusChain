# CampusChain - Decentralized University Ecosystem (DUE)

A fully functional Web3 application for universities featuring decentralized identity (SBT), tokenized rewards (ERC-20), achievement badges (ERC-1155), and an integrated AI campus assistant.

## 🚀 Features

- **SoulBound Student ID (SBT)**: Non-transferable ERC-721 NFT serving as decentralized student identity
- **CampusCoin (ERC-20)**: Utility token for rewards and campus transactions
- **Achievement Badges (ERC-1155)**: Multi-token standard for various achievements and certificates
- **AI Campus Assistant**: Powered by Google Gemini with Google Search grounding
- **Event Hub**: Calendar view, registration, QR attendance, and automatic token rewards
- **AI Study Group Matcher**: Smart matching based on courses, interests, and skill levels
- **DAO Voting System**: Decentralized governance for campus proposals
- **Portfolio Page**: Comprehensive profile with resume PDF generation
- **AR Navigator**: Simulated 3D campus navigation (conceptual)

## 🛠️ Tech Stack

### Frontend
- React 18 with functional components and hooks
- Tailwind CSS for styling
- Ethers.js v6+ for Web3 integration
- Vite for build tooling
- Three.js for AR Navigator simulation

### Backend
- Node.js / Express.js
- Firebase Admin SDK (Firestore)
- Google Gemini API
- JWT for QR token generation
- Ethers.js for contract interactions

### Smart Contracts
- Solidity 0.8.20
- OpenZeppelin contracts
- Flow EVM Testnet deployment

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- MetaMask browser extension
- Firebase project (for Firestore)
- Google Gemini API key

### Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd CampusChain
```

2. **Install dependencies**
```bash
# Root dependencies
npm install

# Client dependencies
cd client
npm install
cd ..
```

3. **Configure environment variables**

Create a `.env` file in the root directory:
```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_jwt_secret_key
PRIVATE_KEY=your_private_key_for_contract_deployment

# Firebase Configuration
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}

# Contract Addresses (after deployment)
STUDENT_ID_CONTRACT=0x...
CAMPUS_COIN_CONTRACT=0x...
ACHIEVEMENT_BADGES_CONTRACT=0x...
```

4. **Deploy Smart Contracts**

```bash
# Compile contracts
npx hardhat compile

# Deploy to Flow EVM Testnet
npx hardhat run scripts/deploy.js --network flowTestnet
```

5. **Start the application**

```bash
# Development mode (runs both server and client)
npm run dev

# Or run separately:
npm run server  # Backend on port 5000
npm run client  # Frontend on port 3000
```

## 🔗 Network Configuration

The application is configured for **Flow EVM Testnet**:
- Chain ID: 545 (0x221)
- RPC URL: https://evm-testnet.flowverse.co
- Block Explorer: https://evm-testnet.flowverse.co

Make sure to add this network to MetaMask before connecting.

## 📱 Usage

1. **Connect Wallet**: Click "Connect Wallet" and approve MetaMask connection
2. **Verify SBT**: The system will check if you have a Student ID SBT
3. **Explore Features**:
   - Browse and register for events
   - Get matched with study groups
   - Vote on DAO proposals
   - Chat with AI assistant
   - View your portfolio and download resume

## 🏗️ Project Structure

```
CampusChain/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   ├── package.json
│   └── vite.config.js
├── server/                 # Express backend
│   └── index.js           # Main server file
├── solidity/              # Smart contracts
│   ├── StudentIDSBT.sol
│   ├── CampusCoin.sol
│   └── AchievementBadges.sol
├── package.json
├── hardhat.config.js
└── README.md
```

## 🔐 Security Notes

- Never commit `.env` files or private keys
- Use environment variables for all sensitive data
- JWT secrets should be strong and unique
- Contract addresses should be verified after deployment

## 🧪 Testing

```bash
# Test smart contracts
npx hardhat test

# Test backend API
# Use Postman or curl to test endpoints
```

## 📝 API Endpoints

### Authentication
- `POST /api/auth/verify` - Verify wallet address and SBT status

### AI Assistant
- `POST /api/ai/chat` - Chat with AI campus assistant

### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get event details
- `POST /api/events/:id/rsvp` - RSVP to event
- `GET /api/events/:id/generate-qr-data` - Generate QR token
- `POST /api/events/scan-verify` - Verify QR and mint reward
- `GET /api/events/:id/calendar` - Download ICS calendar file

### Study Groups
- `POST /api/study/match` - Find matching study groups

### DAO
- `GET /api/dao/proposals` - Get all proposals
- `POST /api/dao/vote` - Cast a vote

### Portfolio
- `GET /api/portfolio/:address` - Get portfolio data

## 🎨 UI/UX

The application follows a modern, minimal Gen Z aesthetic:
- Dark mode by default (toggle available)
- Rounded corners (rounded-xl)
- Soft shadows and glass morphism effects
- Vibrant neon accent colors (blue, green, purple)
- Fully responsive mobile-first design
- Inter font family

## 🚧 Future Enhancements

- Full AR implementation with device camera
- Email notification service integration
- Real-time chat with WebSocket
- On-chain DAO voting
- NFT marketplace for badges
- Mobile app (React Native)

## 📄 License

MIT

## 👥 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## 🙏 Acknowledgments

- OpenZeppelin for secure smart contract libraries
- Flow Blockchain for EVM testnet
- Google Gemini for AI capabilities
- React Three Fiber for 3D graphics

