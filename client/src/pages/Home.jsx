import React from 'react'
import { Link } from 'react-router-dom'
import { GraduationCap, Calendar, Users, Vote, Sparkles, MapPin, Wallet } from 'lucide-react'

const Home = ({ account, hasSBT }) => {
  const features = [
    {
      icon: <GraduationCap className="w-8 h-8" />,
      title: 'SoulBound Student ID',
      description: 'Your decentralized identity as a non-transferable NFT',
      link: '/portfolio',
      color: 'text-neon-blue'
    },
    {
      icon: <Calendar className="w-8 h-8" />,
      title: 'Event Hub',
      description: 'Discover, register, and attend campus events with QR attendance',
      link: '/events',
      color: 'text-neon-green'
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'AI Study Groups',
      description: 'Get matched with study partners based on your interests',
      link: '/study-groups',
      color: 'text-neon-purple'
    },
    {
      icon: <Vote className="w-8 h-8" />,
      title: 'DAO Voting',
      description: 'Participate in campus governance with your SBT',
      link: '/dao',
      color: 'text-neon-blue'
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'AI Campus Assistant',
      description: 'Get instant help and guidance from our AI assistant',
      link: '/ai-assistant',
      color: 'text-neon-green'
    },
    {
      icon: <MapPin className="w-8 h-8" />,
      title: 'AR Navigator',
      description: 'Navigate campus with augmented reality (simulated)',
      link: '/ar-navigator',
      color: 'text-neon-purple'
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 pt-20 pb-32">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,transparent)]"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Welcome to <span className="text-neon-blue">CampusChain</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Decentralized University Ecosystem - Your Web3 Campus Experience
          </p>
          
          {!account && (
            <div className="flex flex-col items-center space-y-4">
              <p className="text-gray-400">Connect your wallet to get started</p>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Wallet className="w-4 h-4" />
                <span>Flow EVM Testnet</span>
              </div>
            </div>
          )}

          {account && !hasSBT && (
            <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-xl p-4 max-w-md mx-auto">
              <p className="text-yellow-400 mb-3">Student ID (SBT) required to access full features</p>
              <Link
                to="/register-sbt"
                className="inline-block px-4 py-2 rounded-xl bg-neon-blue text-white hover:bg-neon-blue/80 transition-colors"
              >
                Register Now
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-center mb-12 text-gray-900 dark:text-white">
          Platform Features
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Link
              key={index}
              to={feature.link}
              className="group glass rounded-2xl p-6 hover:scale-105 transition-transform duration-300"
            >
              <div className={`${feature.color} mb-4`}>{feature.icon}</div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white group-hover:text-neon-blue transition-colors">
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {feature.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gradient-to-r from-neon-blue/10 to-neon-green/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-neon-blue mb-2">1000+</div>
              <div className="text-gray-600 dark:text-gray-400">Students</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-neon-green mb-2">50+</div>
              <div className="text-gray-600 dark:text-gray-400">Events</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-neon-purple mb-2">200+</div>
              <div className="text-gray-600 dark:text-gray-400">Study Groups</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-neon-blue mb-2">10+</div>
              <div className="text-gray-600 dark:text-gray-400">DAO Proposals</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home

