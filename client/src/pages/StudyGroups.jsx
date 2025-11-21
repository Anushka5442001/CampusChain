import React, { useState, useEffect } from 'react'
import { Users, Search, MessageCircle, Plus } from 'lucide-react'

const StudyGroups = ({ account, hasSBT }) => {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(false)
  const [interests, setInterests] = useState('')
  const [skillLevel, setSkillLevel] = useState('beginner')
  const [selectedGroup, setSelectedGroup] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')

  useEffect(() => {
    if (account && hasSBT) {
      findMatches()
    }
  }, [account, hasSBT])

  const findMatches = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/study/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: account,
          interests: interests.split(',').map(i => i.trim()).filter(i => i),
          skillLevel,
          timeSlots: []
        })
      })
      const data = await response.json()
      setMatches(data.matches || [])
    } catch (error) {
      console.error('Error finding matches:', error)
    }
    setLoading(false)
  }

  const sendMessage = () => {
    if (!newMessage.trim()) return
    
    const message = {
      id: Date.now(),
      sender: account,
      text: newMessage,
      timestamp: new Date().toISOString()
    }
    
    setMessages([...messages, message])
    setNewMessage('')
  }

  if (!hasSBT) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-xl text-gray-600 dark:text-gray-400">Student ID (SBT) required</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-gray-900 dark:text-white">AI Study Group Matcher</h1>

        {/* Search Form */}
        <div className="glass rounded-2xl p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Interests (comma-separated)
              </label>
              <input
                type="text"
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                placeholder="e.g., React, Blockchain, AI"
                className="w-full px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Skill Level
              </label>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-gray-900 dark:text-white"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={findMatches}
                disabled={loading}
                className="w-full px-6 py-2 rounded-xl bg-neon-blue text-white hover:bg-neon-blue/80 transition-colors flex items-center justify-center space-x-2"
              >
                <Search className="w-4 h-4" />
                <span>{loading ? 'Searching...' : 'Find Matches'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Matched Groups */}
        {matches.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {matches.map((group) => (
              <div
                key={group.id}
                className="glass rounded-2xl p-6 hover:scale-105 transition-transform cursor-pointer"
                onClick={() => setSelectedGroup(group)}
              >
                <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">{group.name}</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">{group.description}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="px-3 py-1 rounded-full bg-neon-blue/20 text-neon-blue">
                    {group.skillLevel}
                  </span>
                  <span className="text-gray-500">Match: {group.matchScore}%</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Chat Interface */}
        {selectedGroup && (
          <div className="glass rounded-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedGroup.name}</h2>
              <button
                onClick={() => setSelectedGroup(null)}
                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                Close
              </button>
            </div>

            <div className="h-96 overflow-y-auto mb-4 space-y-4">
              {messages.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No messages yet. Start the conversation!</p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === account ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2 rounded-xl ${
                        msg.sender === account
                          ? 'bg-neon-blue text-white'
                          : 'bg-white/10 text-gray-900 dark:text-white'
                      }`}
                    >
                      <p>{msg.text}</p>
                      <p className="text-xs mt-1 opacity-70">
                        {new Date(msg.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex space-x-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-gray-900 dark:text-white"
              />
              <button
                onClick={sendMessage}
                className="px-6 py-2 rounded-xl bg-neon-blue text-white hover:bg-neon-blue/80 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default StudyGroups

