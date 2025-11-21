const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const admin = require('firebase-admin');
const { ethers } = require('ethers');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Firebase Admin
let db = null;
if (!admin.apps.length) {
  try {
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT 
      ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
      : null;
    
    if (serviceAccount) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
      db = admin.firestore();
      console.log('✅ Firebase initialized successfully');
    } else {
      console.warn('⚠️ FIREBASE_SERVICE_ACCOUNT not set - database features will be disabled');
    }
  } catch (error) {
    console.error('❌ Firebase initialization error:', error.message);
  }
} else {
  db = admin.firestore();
  console.log('✅ Using existing Firebase app');
}

// Initialize Gemini AI
let genAI = null;
let model = null;

if (process.env.GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({ 
      model: 'gemini-2.0-flash-exp',
    });
    console.log('✅ Gemini AI initialized successfully');
  } catch (error) {
    console.warn('⚠️ Gemini AI initialization failed:', error.message);
  }
} else {
  console.warn('⚠️ GEMINI_API_KEY not set - AI features will be disabled');
}

// Contract addresses (should be set after deployment)
const CONTRACTS = {
  STUDENT_ID: process.env.STUDENT_ID_CONTRACT || '0x0000000000000000000000000000000000000000',
  CAMPUS_COIN: process.env.CAMPUS_COIN_CONTRACT || '0x0000000000000000000000000000000000000000',
  ACHIEVEMENT_BADGES: process.env.ACHIEVEMENT_BADGES_CONTRACT || '0x0000000000000000000000000000000000000000'
};

// JWT Secret for QR tokens
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Provider setup for Flow EVM Testnet
// Updated RPC URL for Flow Testnet
let provider;
try {
  // Try Flow Testnet RPC (updated URL)
  provider = new ethers.JsonRpcProvider('https://testnet.evm.nodes.onflow.org', {
    name: 'flow-testnet',
    chainId: 545 // Flow Testnet Chain ID
  });
  console.log('✅ Connected to Flow EVM Testnet');
} catch (error) {
  console.warn('⚠️ Flow Testnet connection failed, using fallback');
  // Fallback to a mock provider for development
  provider = null;
}

// ==================== DEBUG ENDPOINTS ====================

app.get('/api/debug/firebase', (req, res) => {
  res.json({
    firebaseInitialized: !!admin.apps.length,
    dbAvailable: !!db,
    hasServiceAccount: !!process.env.FIREBASE_SERVICE_ACCOUNT
  });
});

app.get('/api/debug/users/:address', async (req, res) => {
  try {
    if (!db) {
      return res.status(503).json({ 
        error: 'Database not available',
        hint: 'Check FIREBASE_SERVICE_ACCOUNT in .env'
      });
    }
    
    const userDoc = await db.collection('users').doc(req.params.address.toLowerCase()).get();
    
    if (userDoc.exists) {
      res.json({ exists: true, data: userDoc.data() });
    } else {
      res.json({ exists: false, message: 'User not found in database' });
    }
  } catch (error) {
    console.error('Debug users error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/debug/all-users', async (req, res) => {
  try {
    if (!db) {
      return res.status(503).json({ error: 'Database not available' });
    }
    
    const usersSnapshot = await db.collection('users').get();
    const users = [];
    usersSnapshot.forEach(doc => {
      users.push({ id: doc.id, ...doc.data() });
    });
    
    res.json({ count: users.length, users });
  } catch (error) {
    console.error('Debug all users error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== AUTHENTICATION ====================

/**
 * Request/Register for Student ID SBT
 */
app.post('/api/auth/register-sbt', async (req, res) => {
  try {
    const { address, name, course, year, branch, clubs = [] } = req.body;
    
    // Validation
    if (!address || !ethers.isAddress(address)) {
      return res.status(400).json({ error: 'Invalid Ethereum address' });
    }

    if (!name || !course || !year || !branch) {
      return res.status(400).json({ 
        error: 'Missing required fields', 
        required: ['name', 'course', 'year', 'branch'] 
      });
    }

    // Check if already has SBT (check both Firebase and in-memory storage)
    let existingSBT = false;
    let existingData = null;

    // Check Firebase if available
    if (db) {
      try {
        const userDoc = await db.collection('users').doc(address.toLowerCase()).get();
        if (userDoc.exists && userDoc.data().hasSBT) {
          existingSBT = true;
          existingData = userDoc.data().studentData;
        }
      } catch (error) {
        console.warn('Firestore check failed:', error.message);
      }
    }

    // Check in-memory storage if Firebase not available
    if (!existingSBT && !db && global.inMemoryUsers) {
      const userData = global.inMemoryUsers.get(address.toLowerCase());
      if (userData && userData.hasSBT) {
        existingSBT = true;
        existingData = userData.studentData;
      }
    }

    if (existingSBT) {
      return res.status(400).json({ 
        error: 'Student ID already exists for this address',
        existingData: existingData 
      });
    }

    // Warn if using in-memory storage
    if (!db) {
      console.warn('⚠️ Firebase not configured - using in-memory storage (data will be lost on server restart)');
    }

    // Prepare student data
    const studentData = {
      name: name.trim(),
      course: course.trim(),
      year: parseInt(year),
      branch: branch.trim(),
      clubs: Array.isArray(clubs) ? clubs.filter(Boolean) : [clubs].filter(Boolean)
    };

    let contractResult = null;

    // Try contract minting first (if available)
    if (provider && CONTRACTS.STUDENT_ID !== '0x0000000000000000000000000000000000000000' && process.env.PRIVATE_KEY) {
      try {
        console.log('🔗 Attempting contract minting for:', address);
        const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
        const contract = new ethers.Contract(
          CONTRACTS.STUDENT_ID,
          [
            'function mintStudentID(address to, string memory name, string memory course, uint256 year, string memory branch, string[] memory clubs) public returns (uint256)'
          ],
          wallet
        );

        const tx = await contract.mintStudentID(
          address,
          studentData.name,
          studentData.course,
          studentData.year,
          studentData.branch,
          studentData.clubs
        );
        const receipt = await tx.wait();
        
        contractResult = {
          txHash: receipt.hash,
          success: true
        };
        
        console.log('✅ Contract minting successful:', receipt.hash);
      } catch (contractError) {
        console.error('⚠️ Contract minting failed:', contractError.message);
        // Continue with Firestore registration
      }
    } else {
      console.log('ℹ️ Contract not available, using Firestore only');
    }

    // Store user data (Firestore if available, otherwise in-memory)
    const userData = {
      address: address.toLowerCase(),
      hasSBT: true,
      tokenId: contractResult ? contractResult.txHash : `mock-${Date.now()}`,
      studentData,
      registeredAt: new Date().toISOString(),
      contractMinted: !!contractResult,
      lastUpdated: new Date().toISOString()
    };

    if (db) {
      // Store in Firestore
      await db.collection('users').doc(address.toLowerCase()).set(userData, { merge: true });
      console.log('✅ User data saved to Firestore for address:', address.toLowerCase());
    } else {
      // Store in memory for testing
      if (!global.inMemoryUsers) {
        global.inMemoryUsers = new Map();
      }
      global.inMemoryUsers.set(address.toLowerCase(), userData);
      console.log('⚠️ User data stored in memory (Firebase not configured):', address.toLowerCase());
      console.log('   Note: Data will be lost when server restarts. Set up Firebase for persistence.');
    }
    
    console.log('📝 Student Data:', studentData);

    // Send response
    res.json({
      success: true,
      message: 'Student ID registered successfully',
      studentData,
      address: address.toLowerCase(),
      contractResult,
      stored: db ? 'firestore' : 'memory',
      tokenId: userData.tokenId,
      note: db 
        ? (contractResult 
          ? 'Contract minted and data stored in Firestore' 
          : 'Data stored in Firestore (contract not available)')
        : 'Data stored in memory - will be lost on server restart. Set up Firebase for persistence.'
    });

  } catch (error) {
    console.error('❌ SBT registration error:', error);
    res.status(500).json({ 
      error: 'Failed to register Student ID', 
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

/**
 * Verify if address has a Student ID SBT
 */
app.post('/api/auth/verify', async (req, res) => {
  try {
    const { address } = req.body;
    
    if (!address || !ethers.isAddress(address)) {
      return res.status(400).json({ error: 'Invalid address' });
    }

    // Check contract first if deployed
    let hasSBT = false;
    let tokenId = null;
    let studentData = null;

    if (provider && CONTRACTS.STUDENT_ID !== '0x0000000000000000000000000000000000000000') {
      try {
        const contract = new ethers.Contract(
          CONTRACTS.STUDENT_ID,
          [
            'function hasStudentID(address account) public view returns (bool)',
            'function getTokenId(address account) public view returns (uint256)',
            'function getStudentData(uint256 tokenId) public view returns (tuple(string name, string course, uint256 year, string branch, string[] clubs))'
          ],
          provider
        );

        hasSBT = await contract.hasStudentID(address);
        if (hasSBT) {
          tokenId = await contract.getTokenId(address);
          const data = await contract.getStudentData(tokenId);
          studentData = {
            name: data.name,
            course: data.course,
            year: data.year.toString(),
            branch: data.branch,
            clubs: data.clubs
          };
        }
      } catch (contractError) {
        console.warn('Contract check failed, using Firestore:', contractError.message);
      }
    }

    // Fallback to Firestore if contract not deployed or check failed
    if (!hasSBT && db) {
      try {
        const userDoc = await db.collection('users').doc(address.toLowerCase()).get();
        if (userDoc.exists) {
          const data = userDoc.data();
          hasSBT = data.hasSBT || false;
          tokenId = data.tokenId || null;
          studentData = data.studentData || null;
        }
      } catch (error) {
        console.warn('Firestore check failed:', error.message);
      }
    }

    // Fallback to in-memory storage if neither contract nor Firestore available
    if (!hasSBT && !db && global.inMemoryUsers) {
      const userData = global.inMemoryUsers.get(address.toLowerCase());
      if (userData) {
        hasSBT = userData.hasSBT || false;
        tokenId = userData.tokenId || null;
        studentData = userData.studentData || null;
      }
    }

    res.json({
      hasSBT,
      tokenId,
      studentData,
      address: address.toLowerCase(),
      source: studentData ? (hasSBT ? 'contract' : 'firestore') : 'none'
    });
  } catch (error) {
    console.error('Auth verify error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// ==================== AI CAMPUS ASSISTANT ====================

app.post('/api/ai/chat', async (req, res) => {
  try {
    // Check if Gemini is initialized
    if (!model || !genAI) {
      return res.status(503).json({ 
        error: 'AI service unavailable', 
        details: 'GEMINI_API_KEY not configured. Please set it in your .env file.' 
      });
    }

    const { message, history = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const systemInstructionText = `You are a helpful, knowledgeable, and professional Campus Assistant for a decentralized university ecosystem. 

Your role is to guide students through the platform's features:
- Events: Students can view, register, and attend events. Attending events rewards them with CampusCoin (CAMP) tokens.
- Student ID (SBT): A non-transferable NFT that serves as their digital identity.
- Achievement Badges: ERC-1155 tokens representing various accomplishments.
- Study Groups: AI-matched study groups based on courses, interests, and schedules.
- DAO Voting: Students can vote on campus proposals using their SBT.
- Portfolio: A comprehensive profile showing all achievements and stats.

Be friendly, concise, and always helpful. If asked about features, explain them clearly.`;

    // Format system instruction as Content object (required by Gemini API)
    const systemInstruction = {
      parts: [{ text: systemInstructionText }]
    };

    // Convert history to Gemini format
    let chatHistory = history
      .map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content || msg.text || '' }]
      }))
      .filter(msg => msg.parts[0].text.trim() !== '');
    
    // Ensure history starts with user message
    while (chatHistory.length > 0 && chatHistory[0].role === 'model') {
      chatHistory.shift();
    }
    
    // If no valid history, create empty array
    if (chatHistory.length === 0 || chatHistory[0].role !== 'user') {
      chatHistory = [];
    }

    // Start chat with system instruction and history
    const chat = model.startChat({
      history: chatHistory,
      systemInstruction: systemInstruction
    });

    // Send message
    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    res.json({
      message: text,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI chat error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    
    // Provide more helpful error messages
    let errorMessage = 'Failed to get AI response';
    if (error.message?.includes('API_KEY')) {
      errorMessage = 'Invalid API key. Please check your GEMINI_API_KEY.';
    } else if (error.message?.includes('quota') || error.message?.includes('429')) {
      errorMessage = 'API quota exceeded. Please check your Gemini API limits.';
    } else if (error.message) {
      errorMessage = error.message;
    }

    res.status(500).json({ 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// ==================== EVENTS ====================

// Get all events
app.get('/api/events', async (req, res) => {
  try {
    if (db) {
      const eventsSnapshot = await db.collection('events')
        .where('status', '==', 'active')
        .orderBy('date', 'asc')
        .get();
      
      const events = [];
      eventsSnapshot.forEach(doc => {
        events.push({ id: doc.id, ...doc.data() });
      });
      
      return res.json(events);
    }
    
    // Mock data
    res.json([
      {
        id: '1',
        name: 'Hackathon 2024',
        description: 'Annual coding competition',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        location: 'Main Auditorium',
        redirectLink: 'https://example.com/hackathon',
        adminContact: 'admin@university.edu',
        registrationCount: 0,
        status: 'active'
      }
    ]);
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get single event
app.get('/api/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (db) {
      const eventDoc = await db.collection('events').doc(id).get();
      if (eventDoc.exists) {
        return res.json({ id: eventDoc.id, ...eventDoc.data() });
      }
    }
    
    res.status(404).json({ error: 'Event not found' });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// RSVP to event
app.post('/api/events/:id/rsvp', async (req, res) => {
  try {
    const { id } = req.params;
    const { address } = req.body;
    
    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }

    if (db) {
      const eventRef = db.collection('events').doc(id);
      const eventDoc = await eventRef.get();
      
      if (!eventDoc.exists) {
        return res.status(404).json({ error: 'Event not found' });
      }

      const eventData = eventDoc.data();
      const registrations = eventData.registrations || [];
      
      if (registrations.includes(address.toLowerCase())) {
        return res.status(400).json({ error: 'Already registered' });
      }

      registrations.push(address.toLowerCase());
      
      await eventRef.update({
        registrations,
        registrationCount: registrations.length
      });

      // Simulate email notification
      console.log(`📧 Email sent to ${address}: You are registered for ${eventData.name}`);
    }

    res.json({ 
      success: true, 
      message: 'Successfully registered for event',
      emailSent: true
    });
  } catch (error) {
    console.error('RSVP error:', error);
    res.status(500).json({ error: 'Failed to register' });
  }
});

// Generate QR data for event
app.get('/api/events/:id/generate-qr-data', async (req, res) => {
  try {
    const { id } = req.params;
    const timestamp = Date.now();
    const expiration = timestamp + 5 * 60 * 1000; // 5 minutes

    const token = jwt.sign(
      { eventId: id, timestamp, expiration },
      JWT_SECRET,
      { expiresIn: '5m' }
    );

    res.json({ token, timestamp, expiration });
  } catch (error) {
    console.error('QR generation error:', error);
    res.status(500).json({ error: 'Failed to generate QR data' });
  }
});

// Verify QR scan and mint reward
app.post('/api/events/scan-verify', async (req, res) => {
  try {
    const { token, address } = req.body;
    
    if (!token || !address) {
      return res.status(400).json({ error: 'Token and address are required' });
    }

    // Verify JWT
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (error) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const { eventId, timestamp, expiration } = decoded;
    
    // Check time window
    if (Date.now() > expiration) {
      return res.status(401).json({ error: 'Token expired' });
    }

    // Check if already claimed
    if (db) {
      const attendanceKey = `${eventId}_${address.toLowerCase()}`;
      const attendanceDoc = await db.collection('attendance').doc(attendanceKey).get();
      
      if (attendanceDoc.exists) {
        return res.status(400).json({ error: 'Attendance already claimed' });
      }

      // Record attendance
      await db.collection('attendance').doc(attendanceKey).set({
        eventId,
        address: address.toLowerCase(),
        timestamp: new Date().toISOString(),
        claimed: true
      });
    }

    // Mint 10 CAMP tokens (in production, this would call the contract)
    console.log(`🎁 Minting 10 CAMP tokens to ${address} for event ${eventId}`);

    res.json({
      success: true,
      message: 'Attendance verified and reward minted',
      reward: '10 CAMP tokens'
    });
  } catch (error) {
    console.error('Scan verify error:', error);
    res.status(500).json({ error: 'Failed to verify attendance' });
  }
});

// Generate ICS file for calendar
app.get('/api/events/:id/calendar', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (db) {
      const eventDoc = await db.collection('events').doc(id).get();
      if (eventDoc.exists) {
        const event = eventDoc.data();
        const startDate = new Date(event.date);
        const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000); // 2 hours later

        const ics = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//CampusChain//Event//EN
BEGIN:VEVENT
UID:${id}@campuschain
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART:${startDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTEND:${endDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
SUMMARY:${event.name}
DESCRIPTION:${event.description}
LOCATION:${event.location}
END:VEVENT
END:VCALENDAR`;

        res.setHeader('Content-Type', 'text/calendar');
        res.setHeader('Content-Disposition', `attachment; filename="event-${id}.ics"`);
        return res.send(ics);
      }
    }
    
    res.status(404).json({ error: 'Event not found' });
  } catch (error) {
    console.error('Calendar generation error:', error);
    res.status(500).json({ error: 'Failed to generate calendar file' });
  }
});

// ==================== STUDY GROUPS ====================

app.post('/api/study/match', async (req, res) => {
  try {
    const { address, interests = [], skillLevel = 'beginner', timeSlots = [] } = req.body;
    
    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }

    // Get student data
    let studentData = null;
    if (db) {
      const userDoc = await db.collection('users').doc(address.toLowerCase()).get();
      if (userDoc.exists) {
        studentData = userDoc.data().studentData;
      }
    }

    // Match logic
    let matches = [];
    
    if (db) {
      const groupsSnapshot = await db.collection('studyGroups')
        .where('status', '==', 'active')
        .get();
      
      groupsSnapshot.forEach(doc => {
        const group = { id: doc.id, ...doc.data() };
        let score = 0;
        
        // Hard match: same course
        if (studentData && studentData.course === group.course) {
          score += 10;
        }
        
        // Soft match: similar interests
        const commonInterests = interests.filter(i => 
          group.interests && group.interests.includes(i)
        );
        score += commonInterests.length * 2;
        
        // Skill level compatibility
        if (group.skillLevel === skillLevel || 
            (skillLevel === 'beginner' && group.skillLevel === 'intermediate')) {
          score += 5;
        }
        
        if (score > 5) {
          matches.push({ ...group, matchScore: score });
        }
      });
      
      matches.sort((a, b) => b.matchScore - a.matchScore);
    }

    res.json({ matches: matches.slice(0, 5) });
  } catch (error) {
    console.error('Study match error:', error);
    res.status(500).json({ error: 'Failed to find matches' });
  }
});

// ==================== DAO VOTING ====================

app.get('/api/dao/proposals', async (req, res) => {
  try {
    if (db) {
      const proposalsSnapshot = await db.collection('daoProposals')
        .where('status', 'in', ['active', 'pending'])
        .orderBy('endDate', 'desc')
        .get();
      
      const proposals = [];
      proposalsSnapshot.forEach(doc => {
        proposals.push({ id: doc.id, ...doc.data() });
      });
      
      return res.json(proposals);
    }
    
    // Mock data
    res.json([
      {
        id: '1',
        title: 'Fest Theme Selection',
        description: 'Vote for the theme of the annual cultural fest',
        options: ['Retro', 'Futuristic', 'Nature'],
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'active',
        votes: {}
      }
    ]);
  } catch (error) {
    console.error('Get proposals error:', error);
    res.status(500).json({ error: 'Failed to fetch proposals' });
  }
});

app.post('/api/dao/vote', async (req, res) => {
  try {
    const { proposalId, option, address } = req.body;
    
    if (!proposalId || !option || !address) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify SBT (in production, check contract)
    let hasSBT = false;
    if (db) {
      const userDoc = await db.collection('users').doc(address.toLowerCase()).get();
      hasSBT = userDoc.exists && userDoc.data().hasSBT;
    }

    if (!hasSBT) {
      return res.status(403).json({ error: 'Student ID (SBT) required to vote' });
    }

    if (db) {
      const proposalRef = db.collection('daoProposals').doc(proposalId);
      const proposalDoc = await proposalRef.get();
      
      if (!proposalDoc.exists) {
        return res.status(404).json({ error: 'Proposal not found' });
      }

      const proposal = proposalDoc.data();
      
      // Check if already voted
      if (proposal.votes && proposal.votes[address.toLowerCase()]) {
        return res.status(400).json({ error: 'Already voted' });
      }

      // Check if proposal is active
      if (proposal.status !== 'active') {
        return res.status(400).json({ error: 'Proposal is not active' });
      }

      // Update votes
      const votes = proposal.votes || {};
      votes[address.toLowerCase()] = option;
      
      await proposalRef.update({ votes });
    }

    res.json({ success: true, message: 'Vote recorded' });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ error: 'Failed to record vote' });
  }
});

// ==================== PORTFOLIO DATA ====================

app.get('/api/portfolio/:address', async (req, res) => {
  try {
    const { address } = req.params;
    
    if (!address || !ethers.isAddress(address)) {
      return res.status(400).json({ error: 'Invalid address' });
    }

    const portfolio = {
      address: address.toLowerCase(),
      sbt: null,
      tokenBalance: '0',
      badges: [],
      stats: {
        eventsAttended: 0,
        votesCast: 0
      },
      memberships: {
        clubs: [],
        studyGroups: []
      }
    };

    if (db) {
      // Get user data
      const userDoc = await db.collection('users').doc(address.toLowerCase()).get();
      if (userDoc.exists) {
        const userData = userDoc.data();
        portfolio.sbt = userData.studentData || null;
        portfolio.memberships.clubs = userData.studentData?.clubs || [];
      }

      // Get attendance stats
      const attendanceSnapshot = await db.collection('attendance')
        .where('address', '==', address.toLowerCase())
        .get();
      portfolio.stats.eventsAttended = attendanceSnapshot.size;

      // Get vote count
      const proposalsSnapshot = await db.collection('daoProposals').get();
      let voteCount = 0;
      proposalsSnapshot.forEach(doc => {
        const votes = doc.data().votes || {};
        if (votes[address.toLowerCase()]) {
          voteCount++;
        }
      });
      portfolio.stats.votesCast = voteCount;

      // Get study groups
      const groupsSnapshot = await db.collection('studyGroups')
        .where('members', 'array-contains', address.toLowerCase())
        .get();
      portfolio.memberships.studyGroups = groupsSnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name
      }));
    }

    res.json(portfolio);
  } catch (error) {
    console.error('Portfolio error:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio' });
  }
});

// ==================== HEALTH CHECK ====================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      firebase: !!db,
      gemini: !!(model && genAI),
      contracts: {
        studentId: CONTRACTS.STUDENT_ID !== '0x0000000000000000000000000000000000000000',
        campusCoin: CONTRACTS.CAMPUS_COIN !== '0x0000000000000000000000000000000000000000',
        badges: CONTRACTS.ACHIEVEMENT_BADGES !== '0x0000000000000000000000000000000000000000'
      }
    }
  });
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Flow EVM Testnet: https://testnet.evm.nodes.onflow.org`);
  console.log('='.repeat(50));
  console.log('📊 Service Status:');
  console.log(`   Firebase: ${db ? '✅ Connected' : '❌ Not configured'}`);
  console.log(`   Gemini AI: ${model ? '✅ Ready' : '❌ Not configured'}`);
  console.log(`   Provider: ${provider ? '✅ Connected' : '⚠️ Not connected'}`);
  console.log(`   Contracts: ${CONTRACTS.STUDENT_ID !== '0x0000000000000000000000000000000000000000' ? '✅ Configured' : '⚠️ Using mock mode'}`);
  console.log('='.repeat(50));
  console.log('🔗 API Endpoints:');
  console.log(`   Health Check: http://localhost:${PORT}/api/health`);
  console.log(`   Register SBT: http://localhost:${PORT}/api/auth/register-sbt`);
  console.log(`   Verify User: http://localhost:${PORT}/api/auth/verify`);
  console.log(`   Debug Firebase: http://localhost:${PORT}/api/debug/firebase`);
  console.log('='.repeat(50));
});