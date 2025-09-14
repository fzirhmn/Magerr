"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Play, Pause, Square, Clock, Zap, Coffee, Moon } from 'lucide-react'
import ProcrastinationCharts from '@/components/ProcrastinationCharts'

interface Session {
  id: string
  duration: number
  taskDescription: string
  mood: string
  startTime: string
}

interface Stats {
  totalDuration: number
  sessionCount: number
  averageDuration: number
  moodStats: Record<string, number>
  hourlyStats: number[]
  last7Days: Array<{
    date: string
    totalDuration: number
    sessionCount: number
  }>
  sessions: Session[]
}

export default function ProcrastinatorsJournal() {
  const [isActive, setIsActive] = useState(false)
  const [time, setTime] = useState(0)
  const [currentTask, setCurrentTask] = useState('')
  const [mood, setMood] = useState('')
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(false)

  const moods = [
    { emoji: '😌', label: 'Relaxed', color: 'bg-green-100 text-green-800' },
    { emoji: '😰', label: 'Anxious', color: 'bg-yellow-100 text-yellow-800' },
    { emoji: '🎨', label: 'Creative', color: 'bg-purple-100 text-purple-800' },
    { emoji: '😔', label: 'Guilty', color: 'bg-red-100 text-red-800' },
    { emoji: '🤔', label: 'Thoughtful', color: 'bg-blue-100 text-blue-800' },
  ]

  // Fetch stats when component mounts
  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/sessions/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isActive) {
      interval = setInterval(() => {
        setTime((time) => time + 1)
      }, 1000)
    } else if (interval) {
      clearInterval(interval)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive])

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleStartStop = async () => {
    if (isActive) {
      // Stop the session and save to database
      setLoading(true)
      try {
        const response = await fetch('/api/sessions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            taskDescription: currentTask || 'Untitled Procrastination',
            mood: mood || 'Unknown',
            duration: time
          })
        })

        if (response.ok) {
          setTime(0)
          setCurrentTask('')
          setMood('')
          await fetchStats() // Refresh stats
        }
      } catch (error) {
        console.error('Error saving session:', error)
      } finally {
        setLoading(false)
      }
    }
    setIsActive(!isActive)
  }

  const getTotalProcrastination = () => {
    return stats?.totalDuration || 0
  }

  const getAverageSession = () => {
    return stats?.averageDuration || 0
  }

  const getSessions = () => {
    return stats?.sessions || []
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Clean Header */}
        <div className="text-center mb-12 mt-8">
          <h1 className="text-5xl md:text-6xl font-light text-gray-900 mb-2">
            Magerr Journal
          </h1>
          <p className="text-gray-600">
            Track your creative procrastination moments
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          {/* Main Timer Card */}
          <Card className="lg:col-span-2 bg-white shadow-sm border border-gray-200">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-medium text-gray-900 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Current Session
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Clean Timer Display */}
              <div className="text-center py-8">
                <div className="text-6xl md:text-7xl font-mono font-light text-gray-900 mb-6">
                  {formatTime(time)}
                </div>
                <div className="flex justify-center gap-2">
                  <Button
                    onClick={handleStartStop}
                    size="lg"
                    disabled={loading}
                    className={`px-8 py-3 rounded-lg font-medium transition-colors ${
                      isActive 
                        ? 'bg-red-500 hover:bg-red-600 text-white' 
                        : 'bg-gray-900 hover:bg-gray-800 text-white'
                    }`}
                  >
                    {loading ? (
                      'Saving...'
                    ) : isActive ? (
                      <>
                        <Square className="w-4 h-4 mr-2" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Start
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Clean Task Input */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    What are you procrastinating on?
                  </label>
                  <input
                    type="text"
                    value={currentTask}
                    onChange={(e) => setCurrentTask(e.target.value)}
                    placeholder="e.g., Writing that report, Cleaning my room"
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                    disabled={isActive}
                  />
                </div>

                {/* Clean Mood Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    How does this make you feel?
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {moods.map((moodOption) => (
                      <button
                        key={moodOption.label}
                        onClick={() => setMood(moodOption.label)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                          mood === moodOption.label
                            ? `border-gray-900 ${moodOption.color}`
                            : 'border-gray-300 text-gray-600 hover:border-gray-400'
                        }`}
                        disabled={isActive}
                      >
                        <span className="text-lg">{moodOption.emoji}</span>
                        <span className="text-sm font-medium">{moodOption.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Clean Stats Card */}
          <Card className="bg-white shadow-sm border border-gray-200">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-medium text-gray-900 flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Today's Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <div className="text-3xl font-light text-gray-900 mb-1">
                  {Math.floor(getTotalProcrastination() / 3600)}h{' '}
                  {Math.floor((getTotalProcrastination() % 3600) / 60)}m{' '}
                  {getTotalProcrastination() % 60}s
                </div>
                <div className="text-sm text-gray-600">Total Time</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-medium text-gray-900 mb-1">
                  {stats?.sessionCount || 0}
                </div>
                <div className="text-sm text-gray-600">Sessions</div>
              </div>

              <div className="text-center">
                <div className="text-2xl font-medium text-gray-900 mb-1">
                  {Math.floor((getAverageSession() % 3600) / 60)}m{' '}
                  {getAverageSession() % 60}s
                </div>
                <div className="text-sm text-gray-600">Average</div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="text-sm font-medium text-gray-700 mb-2">Daily Goal</div>
                <Progress value={Math.min((getTotalProcrastination() / 7200) * 100, 100)} className="h-2" />
                <div className="text-xs text-gray-500 mt-1">2 hours of "productive" procrastination</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Clean Recent Sessions */}
        <Card className="bg-white shadow-sm border border-gray-200 mb-8">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-medium text-gray-900 flex items-center gap-2">
              <Coffee className="w-5 h-5" />
              Recent Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {getSessions().length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Moon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No sessions yet. Start your first session!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {getSessions().map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-xl">
                        {moods.find(m => m.label === session.mood)?.emoji || '🤔'}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{session.taskDescription}</div>
                        <div className="text-sm text-gray-600">
                          {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-gray-900">
                        {Math.floor(session.duration / 3600)}h{' '}
                        {Math.floor((session.duration % 3600) / 60)}m{' '}
                        {session.duration % 60}s
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {session.mood}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Clean Charts Section */}
        {stats && (
          <div className="mb-8">
            <h3 className="text-xl font-medium text-gray-900 mb-6">Your Patterns</h3>
            <ProcrastinationCharts stats={stats} />
          </div>
        )}

        {/* Clean Insight Card */}
        <Card className="bg-white shadow-sm border border-gray-200">
          <CardContent className="p-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Today's Insight</h3>
              <p className="text-gray-700">
                {(() => {
                  const sessions = getSessions();
                  
                  if (sessions.length === 0) {
                    return "Ready to start tracking your procrastination journey?";
                  }

                  const totalSeconds = getTotalProcrastination();
                  const hours = Math.floor(totalSeconds / 3600);
                  const minutes = Math.floor((totalSeconds % 3600) / 60);

                  let formattedDuration = "";
                  if (hours > 0) {
                    formattedDuration += `${hours}h `;
                  }
                  if (minutes > 0 || hours === 0) {
                    formattedDuration += `${minutes}m`;
                  }
                  
                  let message = `You've spent ${formattedDuration.trim()} procrastinating across ${stats?.sessionCount} sessions today.`;

                  if (getAverageSession() > 30) {
                    message += " Your sessions are getting longer - you might be in deep focus mode.";
                  } else {
                    message += " Nice short sessions - you're taking productive breaks.";
                  }

                  return message;
                })()}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}