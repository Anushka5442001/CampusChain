# How to Add Student ID (SBT)

The Student ID (SBT) is a SoulBound Token that serves as your decentralized identity on CampusChain. It's required to access most features like events, study groups, and DAO voting.

## Method 1: Using the Registration Page (Recommended)

### Steps:

1. **Connect Your Wallet**
   - Make sure MetaMask is installed and connected
   - Ensure you're on Flow EVM Testnet

2. **Navigate to Registration**
   - Click "Register Now" button on the home page (if you don't have an SBT)
   - Or go directly to: `http://localhost:3000/register-sbt`

3. **Fill Out the Form**
   - **Full Name**: Your full name
   - **Course**: Your course/program (e.g., "Computer Science")
   - **Year**: Select your current year (1st, 2nd, 3rd, or 4th)
   - **Branch**: Your branch/department (e.g., "Engineering")
   - **Clubs**: Optional - List clubs you're part of (comma-separated)

4. **Submit**
   - Click "Register Student ID"
   - Wait for confirmation
   - You'll be redirected to your portfolio page

## Method 2: Using the API Directly

### For Development/Testing:

```bash
curl -X POST http://localhost:5000/api/auth/register-sbt \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0xYourWalletAddress",
    "name": "John Doe",
    "course": "Computer Science",
    "year": 2,
    "branch": "Engineering",
    "clubs": ["Coding Club", "Debate Society"]
  }'
```

## Method 3: Direct Contract Interaction (Advanced)

If contracts are deployed and you have admin access:

### Using Hardhat Console:

```bash
npx hardhat console --network flowTestnet
```

```javascript
const StudentIDSBT = await ethers.getContractFactory("StudentIDSBT");
const contract = await StudentIDSBT.attach("0xYourContractAddress");

// Mint SBT (only owner can do this)
const tx = await contract.mintStudentID(
  "0xStudentAddress",
  "John Doe",
  "Computer Science",
  2,
  "Engineering",
  ["Coding Club", "Debate Society"]
);

await tx.wait();
console.log("SBT minted!");
```

## How It Works

### Mock Mode (Default)
- If contracts aren't deployed, the system uses Firestore to store SBT data
- This allows testing without deploying contracts
- Data is stored in the `users` collection in Firestore

### Production Mode
- When contracts are deployed and `PRIVATE_KEY` is set in `.env`:
  - The backend will mint a real SBT on-chain
  - The SBT is stored on the blockchain (Flow EVM Testnet)
  - It's non-transferable (SoulBound)

## Verification

After registration, the system automatically verifies your SBT:

1. **On-chain Check**: If contracts are deployed, it checks the blockchain
2. **Firestore Check**: Falls back to Firestore if contract check fails
3. **Status Display**: Your SBT status is shown in the navbar

## Troubleshooting

### "Student ID already exists"
- You already have an SBT registered for this address
- Check your portfolio page to see your existing SBT

### "Wallet Not Connected"
- Make sure MetaMask is installed and unlocked
- Connect your wallet before registering

### "Contract not deployed"
- This is normal in development mode
- The system will use Firestore mock data
- To use real contracts, deploy them first (see `scripts/deploy.js`)

### Registration Fails
- Check server console for error messages
- Verify all required fields are filled
- Ensure your wallet is connected to Flow EVM Testnet

## Requirements

- **Wallet**: MetaMask with Flow EVM Testnet configured
- **Required Fields**: Name, Course, Year, Branch
- **Optional**: Clubs (can be empty)

## After Registration

Once you have an SBT, you can:
- ✅ Register for events
- ✅ Join study groups
- ✅ Vote in DAO proposals
- ✅ View your portfolio
- ✅ Earn achievement badges
- ✅ Receive CampusCoin rewards

## Admin Setup (For University)

To enable on-chain SBT minting:

1. **Deploy Contracts**:
   ```bash
   npx hardhat run scripts/deploy.js --network flowTestnet
   ```

2. **Set Environment Variables**:
   ```env
   STUDENT_ID_CONTRACT=0x... (from deployment)
   PRIVATE_KEY=0x... (admin wallet private key)
   ```

3. **Grant Permissions** (if needed):
   - The deployer address automatically becomes the owner
   - Only the owner can mint SBTs

## Security Notes

- SBTs are **non-transferable** - once minted, they cannot be moved
- Only the contract owner can mint new SBTs
- Each address can have only one SBT
- SBT data is stored on-chain (in production) or in Firestore (in mock mode)

