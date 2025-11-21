# Project Structure

```
CampusChain/
│
├── client/                          # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.jsx          # Navigation component
│   │   ├── pages/
│   │   │   ├── Home.jsx            # Landing page
│   │   │   ├── Portfolio.jsx       # Student profile & resume
│   │   │   ├── Events.jsx           # Events list
│   │   │   ├── EventDetail.jsx     # Event details with QR
│   │   │   ├── StudyGroups.jsx     # AI study group matcher
│   │   │   ├── DAO.jsx             # DAO voting interface
│   │   │   ├── AIChat.jsx          # AI campus assistant
│   │   │   └── ARNavigator.jsx     # 3D campus navigation
│   │   ├── App.jsx                 # Main app component
│   │   ├── main.jsx                # Entry point
│   │   ├── index.css               # Global styles
│   │   └── App.css                 # App-specific styles
│   ├── index.html                  # HTML template
│   ├── package.json                # Frontend dependencies
│   ├── vite.config.js              # Vite configuration
│   ├── tailwind.config.js          # Tailwind CSS config
│   └── postcss.config.js           # PostCSS config
│
├── server/                          # Express Backend
│   └── index.js                    # Main server file with all API routes
│
├── solidity/                        # Smart Contracts
│   ├── StudentIDSBT.sol            # ERC-721 SoulBound Token
│   ├── CampusCoin.sol              # ERC-20 Utility Token
│   └── AchievementBadges.sol       # ERC-1155 Multi-Token
│
├── scripts/
│   └── deploy.js                   # Contract deployment script
│
├── package.json                     # Root dependencies & scripts
├── hardhat.config.js               # Hardhat configuration
├── .gitignore                      # Git ignore rules
├── env.example                     # Environment variables template
├── README.md                       # Main documentation
├── QUICKSTART.md                   # Quick start guide
└── PROJECT_STRUCTURE.md            # This file
```

## Key Files Explained

### Frontend (client/)
- **App.jsx**: Main application component with routing and wallet connection
- **Navbar.jsx**: Top navigation with wallet connection and theme toggle
- **Pages**: Each feature has its own page component
- **Tailwind CSS**: Used for all styling with custom neon color scheme

### Backend (server/)
- **index.js**: Single file containing all API endpoints:
  - Authentication (`/api/auth/verify`)
  - AI Chat (`/api/ai/chat`)
  - Events (`/api/events/*`)
  - Study Groups (`/api/study/match`)
  - DAO (`/api/dao/*`)
  - Portfolio (`/api/portfolio/:address`)

### Smart Contracts (solidity/)
- **StudentIDSBT.sol**: Non-transferable ERC-721 for student identity
- **CampusCoin.sol**: ERC-20 token with minter role for rewards
- **AchievementBadges.sol**: ERC-1155 for various achievement types

## Data Flow

1. **User connects wallet** → Frontend checks MetaMask
2. **SBT verification** → Backend checks contract/Firestore
3. **Feature access** → Gated by SBT presence
4. **On-chain actions** → Ethers.js contract calls
5. **Off-chain data** → Firestore for events, groups, votes

## Environment Variables

All sensitive configuration is in `.env`:
- API keys (Gemini, Firebase)
- Contract addresses
- JWT secrets
- Private keys (for deployment only)

## Build Outputs

- `client/dist/`: Production build of frontend
- `artifacts/`: Compiled contract ABIs
- `cache/`: Hardhat compilation cache

