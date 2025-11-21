import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GraduationCap, CheckCircle, XCircle } from 'lucide-react'

const RegisterSBT = ({ account, onRegistrationComplete }) => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    course: '',
    year: '1',
    branch: '',
    clubs: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    if (!account) {
      setError('Please connect your wallet first')
      setLoading(false)
      return
    }

    try {
      // Parse clubs (comma-separated)
      const clubsArray = formData.clubs
        .split(',')
        .map(c => c.trim())
        .filter(c => c.length > 0)

      const response = await fetch('/api/auth/register-sbt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: account,
          name: formData.name,
          course: formData.course,
          year: parseInt(formData.year),
          branch: formData.branch,
          clubs: clubsArray
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed')
      }

      setSuccess(true)
      
      // Notify parent component to refresh SBT status
      if (onRegistrationComplete) {
        onRegistrationComplete()
      }
      
      // Redirect to portfolio after 2 seconds
      setTimeout(() => {
        navigate('/portfolio')
      }, 2000)
    } catch (err) {
      console.error('Registration error:', err)
      setError(err.message || 'Failed to register Student ID')
    } finally {
      setLoading(false)
    }
  }

  if (!account) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <XCircle className="w-16 h-16 mx-auto mb-4 text-red-400" />
          <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Wallet Not Connected</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Please connect your wallet to register for a Student ID
          </p>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-400" />
          <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Registration Successful!</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Your Student ID (SBT) has been registered. Redirecting to your portfolio...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center space-x-3 mb-8">
          <GraduationCap className="w-10 h-10 text-neon-blue" />
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Register Student ID</h1>
        </div>

        <div className="glass rounded-2xl p-8">
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Register for your SoulBound Student ID (SBT) to access all campus features. 
            This is a non-transferable NFT that serves as your digital identity.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neon-blue"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Course *
              </label>
              <input
                type="text"
                name="course"
                value={formData.course}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neon-blue"
                placeholder="Computer Science"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Year *
                </label>
                <select
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neon-blue"
                >
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Branch *
                </label>
                <input
                  type="text"
                  name="branch"
                  value={formData.branch}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neon-blue"
                  placeholder="Engineering"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Clubs (comma-separated)
              </label>
              <input
                type="text"
                name="clubs"
                value={formData.clubs}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neon-blue"
                placeholder="Coding Club, Debate Society"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Optional: List clubs you're part of, separated by commas
              </p>
            </div>

            <div className="bg-blue-500/20 border border-blue-500/50 rounded-xl p-4">
              <p className="text-sm text-blue-300">
                <strong>Wallet Address:</strong> {account}
              </p>
              <p className="text-xs text-blue-400 mt-2">
                Your Student ID will be minted to this address
              </p>
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4">
                <p className="text-red-300">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-3 rounded-xl bg-neon-blue text-white hover:bg-neon-blue/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              {loading ? 'Registering...' : 'Register Student ID'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default RegisterSBT

