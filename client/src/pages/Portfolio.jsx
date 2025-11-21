import React, { useState, useEffect } from 'react'
import { Download, Edit2, Save, X, Award, Calendar, Vote, Users, Wallet } from 'lucide-react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const Portfolio = ({ account, provider }) => {
  const [portfolio, setPortfolio] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editData, setEditData] = useState({
    username: '',
    bio: '',
    photo: ''
  })
  const [tokenBalance, setTokenBalance] = useState('0')

  useEffect(() => {
    if (account) {
      fetchPortfolio()
    }
  }, [account])

  const fetchPortfolio = async () => {
    try {
      const response = await fetch(`/api/portfolio/${account}`)
      const data = await response.json()
      setPortfolio(data)
      setEditData({
        username: data.username || '',
        bio: data.bio || '',
        photo: data.photo || ''
      })
      setLoading(false)
    } catch (error) {
      console.error('Error fetching portfolio:', error)
      setLoading(false)
    }
  }

  const saveProfile = async () => {
    try {
      // In production, this would update Firestore
      console.log('Saving profile:', editData)
      setEditing(false)
      // Refresh portfolio
      await fetchPortfolio()
    } catch (error) {
      console.error('Error saving profile:', error)
    }
  }

  const generateResumePDF = async () => {
    try {
      const element = document.getElementById('resume-content')
      const canvas = await html2canvas(element, { scale: 2 })
      const imgData = canvas.toDataURL('image/png')
      
      const pdf = new jsPDF('p', 'mm', 'a4')
      const imgWidth = 210
      const pageHeight = 295
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight
      
      let position = 0
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }
      
      pdf.save(`resume-${account?.slice(0, 6)}.pdf`)
    } catch (error) {
      console.error('Error generating PDF:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">Loading portfolio...</div>
      </div>
    )
  }

  if (!account) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Wallet className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-xl text-gray-600 dark:text-gray-400">Please connect your wallet</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">My Portfolio</h1>
          <button
            onClick={generateResumePDF}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-neon-blue text-white hover:bg-neon-blue/80 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download Resume</span>
          </button>
        </div>

        {/* Resume Content (hidden, for PDF generation) */}
        <div id="resume-content" className="hidden bg-white p-8 text-black">
          <h1 className="text-3xl font-bold mb-4">{portfolio?.sbt?.name || 'Student Name'}</h1>
          <p className="text-lg mb-4">{portfolio?.sbt?.course || 'Course'} - {portfolio?.sbt?.branch || 'Branch'}</p>
          <p className="mb-6">{portfolio?.sbt?.year || 'Year'} Year</p>
          
          <h2 className="text-2xl font-bold mt-6 mb-3">Achievements</h2>
          <p>Events Attended: {portfolio?.stats?.eventsAttended || 0}</p>
          <p>DAO Votes Cast: {portfolio?.stats?.votesCast || 0}</p>
          
          <h2 className="text-2xl font-bold mt-6 mb-3">Badges</h2>
          {portfolio?.badges?.map((badge, i) => (
            <p key={i}>• {badge.name}</p>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-2">
            <div className="glass rounded-2xl p-6 mb-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Profile</h2>
                {!editing ? (
                  <button
                    onClick={() => setEditing(true)}
                    className="p-2 rounded-xl hover:bg-white/10 transition-colors"
                  >
                    <Edit2 className="w-5 h-5 text-neon-blue" />
                  </button>
                ) : (
                  <div className="flex space-x-2">
                    <button
                      onClick={saveProfile}
                      className="p-2 rounded-xl hover:bg-green-500/20 transition-colors"
                    >
                      <Save className="w-5 h-5 text-green-400" />
                    </button>
                    <button
                      onClick={() => setEditing(false)}
                      className="p-2 rounded-xl hover:bg-red-500/20 transition-colors"
                    >
                      <X className="w-5 h-5 text-red-400" />
                    </button>
                  </div>
                )}
              </div>

              {portfolio?.sbt && (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-500 dark:text-gray-400">Name</label>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{portfolio.sbt.name}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500 dark:text-gray-400">Course</label>
                    <p className="text-lg text-gray-700 dark:text-gray-300">{portfolio.sbt.course}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500 dark:text-gray-400">Year</label>
                    <p className="text-lg text-gray-700 dark:text-gray-300">{portfolio.sbt.year}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500 dark:text-gray-400">Branch</label>
                    <p className="text-lg text-gray-700 dark:text-gray-300">{portfolio.sbt.branch}</p>
                  </div>
                  
                  {editing && (
                    <>
                      <div>
                        <label className="text-sm text-gray-500 dark:text-gray-400">Username</label>
                        <input
                          type="text"
                          value={editData.username}
                          onChange={(e) => setEditData({ ...editData, username: e.target.value })}
                          className="w-full mt-1 px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-gray-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 dark:text-gray-400">Bio</label>
                        <textarea
                          value={editData.bio}
                          onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                          className="w-full mt-1 px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-gray-900 dark:text-white"
                          rows="3"
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Badges */}
            <div className="glass rounded-2xl p-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white flex items-center">
                <Award className="w-6 h-6 mr-2 text-neon-blue" />
                Achievement Badges
              </h2>
              {portfolio?.badges && portfolio.badges.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {portfolio.badges.map((badge, index) => (
                    <div key={index} className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{badge.name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{badge.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400">No badges earned yet</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Web3 Identity */}
            <div className="glass rounded-2xl p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Web3 Identity</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-500 dark:text-gray-400">Wallet Address</label>
                  <p className="text-sm font-mono text-gray-700 dark:text-gray-300 break-all">{account}</p>
                </div>
                {portfolio?.sbt && (
                  <div>
                    <label className="text-sm text-gray-500 dark:text-gray-400">SBT Token ID</label>
                    <p className="text-sm font-mono text-gray-700 dark:text-gray-300">{portfolio.sbt.tokenId || 'N/A'}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Token Balance */}
            <div className="glass rounded-2xl p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white flex items-center">
                <Wallet className="w-5 h-5 mr-2 text-neon-green" />
                CampusCoin Balance
              </h2>
              <p className="text-3xl font-bold text-neon-green">{tokenBalance || '0'} CAMP</p>
            </div>

            {/* Statistics */}
            <div className="glass rounded-2xl p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Statistics</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-neon-blue" />
                    <span className="text-gray-700 dark:text-gray-300">Events Attended</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900 dark:text-white">
                    {portfolio?.stats?.eventsAttended || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Vote className="w-5 h-5 text-neon-purple" />
                    <span className="text-gray-700 dark:text-gray-300">DAO Votes</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900 dark:text-white">
                    {portfolio?.stats?.votesCast || 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Memberships */}
            <div className="glass rounded-2xl p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white flex items-center">
                <Users className="w-5 h-5 mr-2 text-neon-blue" />
                Memberships
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-500 dark:text-gray-400">Clubs</label>
                  {portfolio?.memberships?.clubs && portfolio.memberships.clubs.length > 0 ? (
                    <div className="mt-2 space-y-1">
                      {portfolio.memberships.clubs.map((club, i) => (
                        <span key={i} className="inline-block px-3 py-1 mr-2 mb-2 rounded-full bg-neon-blue/20 text-neon-blue text-sm">
                          {club}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">No clubs</p>
                  )}
                </div>
                <div>
                  <label className="text-sm text-gray-500 dark:text-gray-400">Study Groups</label>
                  {portfolio?.memberships?.studyGroups && portfolio.memberships.studyGroups.length > 0 ? (
                    <div className="mt-2 space-y-1">
                      {portfolio.memberships.studyGroups.map((group, i) => (
                        <span key={i} className="inline-block px-3 py-1 mr-2 mb-2 rounded-full bg-neon-green/20 text-neon-green text-sm">
                          {group.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">No study groups</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Portfolio

