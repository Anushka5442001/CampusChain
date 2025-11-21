import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Wallet, Moon, Sun, GraduationCap } from 'lucide-react'

const Navbar = ({ account, connectWallet, hasSBT, darkMode, setDarkMode }) => {
  const location = useLocation()

  const formatAddress = (addr) => {
    if (!addr) return ''
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  return (
    <nav className="glass sticky top-0 z-50 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <GraduationCap className="w-8 h-8 text-neon-blue" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">CampusChain</span>
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            <Link 
              to="/events" 
              className={`px-3 py-2 rounded-xl transition-colors ${
                location.pathname === '/events' 
                  ? 'text-neon-blue font-semibold' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-neon-blue'
              }`}
            >
              Events
            </Link>
            <Link 
              to="/study-groups" 
              className={`px-3 py-2 rounded-xl transition-colors ${
                location.pathname === '/study-groups' 
                  ? 'text-neon-blue font-semibold' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-neon-blue'
              }`}
            >
              Study Groups
            </Link>
            <Link 
              to="/dao" 
              className={`px-3 py-2 rounded-xl transition-colors ${
                location.pathname === '/dao' 
                  ? 'text-neon-blue font-semibold' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-neon-blue'
              }`}
            >
              DAO
            </Link>
            <Link 
              to="/ai-assistant" 
              className={`px-3 py-2 rounded-xl transition-colors ${
                location.pathname === '/ai-assistant' 
                  ? 'text-neon-blue font-semibold' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-neon-blue'
              }`}
            >
              AI Assistant
            </Link>
            <Link 
              to="/portfolio" 
              className={`px-3 py-2 rounded-xl transition-colors ${
                location.pathname === '/portfolio' 
                  ? 'text-neon-blue font-semibold' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-neon-blue'
              }`}
            >
              Portfolio
            </Link>
            <Link 
              to="/ar-navigator" 
              className={`px-3 py-2 rounded-xl transition-colors ${
                location.pathname === '/ar-navigator' 
                  ? 'text-neon-blue font-semibold' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-neon-blue'
              }`}
            >
              AR Navigator
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl bg-white/10 dark:bg-black/20 hover:bg-white/20 transition-colors"
            >
              {darkMode ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-gray-700" />}
            </button>
            
            {account ? (
              <div className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-neon-blue/20 border border-neon-blue/50">
                <Wallet className="w-4 h-4 text-neon-blue" />
                <span className="text-sm font-medium text-neon-blue">{formatAddress(account)}</span>
                {hasSBT && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-green-500/20 text-green-400">SBT</span>
                )}
              </div>
            ) : (
              <button
                onClick={connectWallet}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-neon-blue text-white hover:bg-neon-blue/80 transition-colors neon-glow"
              >
                <Wallet className="w-4 h-4" />
                <span>Connect Wallet</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar

