import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ethers } from 'ethers'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Portfolio from './pages/Portfolio'
import Events from './pages/Events'
import EventDetail from './pages/EventDetail'
import StudyGroups from './pages/StudyGroups'
import DAO from './pages/DAO'
import AIChat from './pages/AIChat'
import ARNavigator from './pages/ARNavigator'
import RegisterSBT from './pages/RegisterSBT'
import './App.css'

const FLOW_EVM_TESTNET = {
  chainId: '0x221',
  chainName: 'Flow EVM Testnet',
  nativeCurrency: {
    name: 'Flow',
    symbol: 'FLOW',
    decimals: 18
  },
  rpcUrls: ['https://evm-testnet.flowverse.co'],
  blockExplorerUrls: ['https://evm-testnet.flowverse.co']
}

function App() {
  const [account, setAccount] = useState(null)
  const [provider, setProvider] = useState(null)
  const [network, setNetwork] = useState(null)
  const [hasSBT, setHasSBT] = useState(false)
  const [loading, setLoading] = useState(true)
  const [darkMode, setDarkMode] = useState(true)

  useEffect(() => {
    // Set dark mode
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  useEffect(() => {
    checkWalletConnection()
  }, [])

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum)
        const accounts = await provider.listAccounts()
        
        if (accounts.length > 0) {
          await connectWallet()
        } else {
          setLoading(false)
        }
      } catch (error) {
        console.error('Error checking wallet:', error)
        setLoading(false)
      }
    } else {
      setLoading(false)
    }
  }

  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === 'undefined') {
        alert('Please install MetaMask!')
        return
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      
      // Request account access
      const accounts = await provider.send('eth_requestAccounts', [])
      const account = accounts[0]
      
      // Check network
      const network = await provider.getNetwork()
      
      // Switch to Flow EVM Testnet if not already
      if (network.chainId !== BigInt(545)) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x221' }]
          })
        } catch (switchError) {
          // Chain doesn't exist, add it
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [FLOW_EVM_TESTNET]
            })
          }
        }
      }

      setProvider(provider)
      setAccount(account)
      setNetwork(network)

      // Verify SBT
      await verifySBT(account)

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0])
          verifySBT(accounts[0])
        } else {
          setAccount(null)
          setHasSBT(false)
        }
      })

      // Listen for network changes
      window.ethereum.on('chainChanged', () => {
        window.location.reload()
      })

      setLoading(false)
    } catch (error) {
      console.error('Error connecting wallet:', error)
      setLoading(false)
    }
  }

  const verifySBT = async (address) => {
    try {
      const response = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address })
      })
      const data = await response.json()
      setHasSBT(data.hasSBT || false)
      return data.hasSBT || false
    } catch (error) {
      console.error('Error verifying SBT:', error)
      return false
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <Router>
      <div className={`min-h-screen ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
        <Navbar 
          account={account} 
          connectWallet={connectWallet} 
          hasSBT={hasSBT}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
        <Routes>
          <Route path="/" element={<Home account={account} hasSBT={hasSBT} />} />
          <Route path="/portfolio" element={<Portfolio account={account} provider={provider} />} />
          <Route path="/events" element={<Events account={account} hasSBT={hasSBT} />} />
          <Route path="/events/:id" element={<EventDetail account={account} hasSBT={hasSBT} />} />
          <Route path="/study-groups" element={<StudyGroups account={account} hasSBT={hasSBT} />} />
          <Route path="/dao" element={<DAO account={account} hasSBT={hasSBT} />} />
          <Route path="/ai-assistant" element={<AIChat account={account} />} />
          <Route path="/ar-navigator" element={<ARNavigator />} />
          <Route path="/register-sbt" element={<RegisterSBT account={account} onRegistrationComplete={() => verifySBT(account)} />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App

