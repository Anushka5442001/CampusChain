import React, { useState, useEffect } from 'react'
import { Vote, Clock, CheckCircle } from 'lucide-react'
import { format } from 'date-fns'

const DAO = ({ account, hasSBT }) => {
  const [proposals, setProposals] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedProposal, setSelectedProposal] = useState(null)
  const [selectedOption, setSelectedOption] = useState('')

  useEffect(() => {
    fetchProposals()
  }, [])

  const fetchProposals = async () => {
    try {
      const response = await fetch('/api/dao/proposals')
      const data = await response.json()
      setProposals(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching proposals:', error)
      setLoading(false)
    }
  }

  const handleVote = async () => {
    if (!selectedOption) {
      alert('Please select an option')
      return
    }

    try {
      const response = await fetch('/api/dao/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proposalId: selectedProposal.id,
          option: selectedOption,
          address: account
        })
      })

      if (response.ok) {
        alert('Vote recorded successfully!')
        setSelectedProposal(null)
        fetchProposals()
      } else {
        const data = await response.json()
        alert(data.error || 'Voting failed')
      }
    } catch (error) {
      console.error('Vote error:', error)
      alert('Failed to vote')
    }
  }

  const getVoteCounts = (proposal) => {
    const votes = proposal.votes || {}
    const counts = {}
    proposal.options.forEach(opt => {
      counts[opt] = Object.values(votes).filter(v => v === opt).length
    })
    return counts
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">Loading proposals...</div>
      </div>
    )
  }

  if (!hasSBT) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Vote className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-xl text-gray-600 dark:text-gray-400">Student ID (SBT) required to vote</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-gray-900 dark:text-white">DAO Voting</h1>

        {proposals.length === 0 ? (
          <div className="text-center py-12">
            <Vote className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <p className="text-xl text-gray-600 dark:text-gray-400">No active proposals</p>
          </div>
        ) : (
          <div className="space-y-6">
            {proposals.map((proposal) => {
              const voteCounts = getVoteCounts(proposal)
              const hasVoted = proposal.votes && proposal.votes[account?.toLowerCase()]
              const isActive = proposal.status === 'active' && new Date(proposal.endDate) > new Date()

              return (
                <div key={proposal.id} className="glass rounded-2xl p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        {proposal.title}
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400">{proposal.description}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        isActive
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-gray-500/20 text-gray-400'
                      }`}
                    >
                      {isActive ? 'Active' : 'Closed'}
                    </span>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
                      <Clock className="w-4 h-4 mr-1" />
                      Ends: {format(new Date(proposal.endDate), 'MMM dd, yyyy')}
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    {proposal.options.map((option) => {
                      const count = voteCounts[option] || 0
                      const total = Object.values(voteCounts).reduce((a, b) => a + b, 0)
                      const percentage = total > 0 ? (count / total) * 100 : 0

                      return (
                        <div key={option} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-700 dark:text-gray-300">{option}</span>
                            <span className="text-gray-500">{count} votes ({percentage.toFixed(1)}%)</span>
                          </div>
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-neon-blue transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {isActive && !hasVoted && (
                    <button
                      onClick={() => setSelectedProposal(proposal)}
                      className="px-6 py-2 rounded-xl bg-neon-blue text-white hover:bg-neon-blue/80 transition-colors"
                    >
                      Vote
                    </button>
                  )}

                  {hasVoted && (
                    <div className="flex items-center space-x-2 text-green-400">
                      <CheckCircle className="w-5 h-5" />
                      <span>You voted: {proposal.votes[account?.toLowerCase()]}</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Vote Modal */}
        {selectedProposal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="glass rounded-2xl p-6 max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                {selectedProposal.title}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">{selectedProposal.description}</p>

              <div className="space-y-2 mb-6">
                {selectedProposal.options.map((option) => (
                  <button
                    key={option}
                    onClick={() => setSelectedOption(option)}
                    className={`w-full px-4 py-3 rounded-xl text-left transition-colors ${
                      selectedOption === option
                        ? 'bg-neon-blue text-white'
                        : 'bg-white/10 text-gray-900 dark:text-white hover:bg-white/20'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={() => {
                    setSelectedProposal(null)
                    setSelectedOption('')
                  }}
                  className="flex-1 px-4 py-2 rounded-xl bg-white/10 text-gray-900 dark:text-white hover:bg-white/20 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleVote}
                  disabled={!selectedOption}
                  className="flex-1 px-4 py-2 rounded-xl bg-neon-blue text-white hover:bg-neon-blue/80 transition-colors disabled:opacity-50"
                >
                  Submit Vote
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DAO

