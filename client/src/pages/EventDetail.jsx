import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Calendar, MapPin, Users, Clock, ExternalLink, Download, QrCode } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { format } from 'date-fns'

const EventDetail = ({ account, hasSBT }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qrData, setQrData] = useState(null)
  const [registered, setRegistered] = useState(false)
  const [qrRefreshInterval, setQrRefreshInterval] = useState(null)

  useEffect(() => {
    fetchEvent()
    if (account) {
      checkRegistration()
    }
    return () => {
      if (qrRefreshInterval) {
        clearInterval(qrRefreshInterval)
      }
    }
  }, [id, account])

  const fetchEvent = async () => {
    try {
      const response = await fetch(`/api/events/${id}`)
      const data = await response.json()
      setEvent(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching event:', error)
      setLoading(false)
    }
  }

  const checkRegistration = async () => {
    if (!event) return
    const registrations = event.registrations || []
    setRegistered(registrations.includes(account?.toLowerCase()))
  }

  const handleRSVP = async () => {
    if (!hasSBT) {
      alert('Student ID (SBT) required to register')
      return
    }

    try {
      const response = await fetch(`/api/events/${id}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: account })
      })

      if (response.ok) {
        setRegistered(true)
        alert('Successfully registered! Email notification sent.')
        fetchEvent()
      } else {
        const data = await response.json()
        alert(data.error || 'Registration failed')
      }
    } catch (error) {
      console.error('RSVP error:', error)
      alert('Failed to register')
    }
  }

  const downloadCalendar = async () => {
    try {
      const response = await fetch(`/api/events/${id}/calendar`)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `event-${id}.ics`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Calendar download error:', error)
    }
  }

  const generateQR = async () => {
    try {
      const response = await fetch(`/api/events/${id}/generate-qr-data`)
      const data = await response.json()
      setQrData(data.token)

      // Refresh QR every 30 seconds
      const interval = setInterval(async () => {
        const res = await fetch(`/api/events/${id}/generate-qr-data`)
        const newData = await res.json()
        setQrData(newData.token)
      }, 30000)

      setQrRefreshInterval(interval)
    } catch (error) {
      console.error('QR generation error:', error)
    }
  }

  useEffect(() => {
    if (event && event.status === 'active') {
      generateQR()
    }
  }, [event])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">Loading event...</div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 dark:text-gray-400">Event not found</p>
          <button
            onClick={() => navigate('/events')}
            className="mt-4 px-4 py-2 rounded-xl bg-neon-blue text-white"
          >
            Back to Events
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/events')}
          className="mb-6 text-neon-blue hover:underline"
        >
          ← Back to Events
        </button>

        <div className="glass rounded-2xl p-8 mb-6">
          <h1 className="text-4xl font-bold mb-4 text-gray-900 dark:text-white">{event.name}</h1>
          
          <div className="space-y-3 mb-6">
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <Clock className="w-5 h-5 mr-2" />
              {format(new Date(event.date), 'MMMM dd, yyyy h:mm a')}
            </div>
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <MapPin className="w-5 h-5 mr-2" />
              {event.location}
            </div>
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <Users className="w-5 h-5 mr-2" />
              {event.registrationCount || 0} registered
            </div>
          </div>

          <p className="text-gray-700 dark:text-gray-300 mb-6 whitespace-pre-line">{event.description}</p>

          {event.redirectLink && (
            <a
              href={event.redirectLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-neon-blue text-white hover:bg-neon-blue/80 transition-colors mb-4"
            >
              <ExternalLink className="w-4 h-4" />
              <span>External Registration</span>
            </a>
          )}

          <div className="flex flex-wrap gap-4 mt-6">
            {hasSBT && (
              <button
                onClick={handleRSVP}
                disabled={registered}
                className={`px-6 py-3 rounded-xl font-semibold transition-colors ${
                  registered
                    ? 'bg-gray-500 text-white cursor-not-allowed'
                    : 'bg-neon-green text-white hover:bg-neon-green/80'
                }`}
              >
                {registered ? 'Registered' : 'RSVP'}
              </button>
            )}
            
            <button
              onClick={downloadCalendar}
              className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-gray-900 dark:text-white hover:bg-white/20 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Add to Calendar</span>
            </button>
          </div>
        </div>

        {/* QR Code for Attendance */}
        {qrData && hasSBT && (
          <div className="glass rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white flex items-center justify-center">
              <QrCode className="w-6 h-6 mr-2" />
              Attendance QR Code
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Scan this QR code at the event to claim your 10 CAMP token reward
            </p>
            <div className="flex justify-center">
              <div className="p-4 bg-white rounded-xl">
                <QRCodeSVG value={qrData} size={256} />
              </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-4">
              QR code refreshes every 30 seconds
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default EventDetail

