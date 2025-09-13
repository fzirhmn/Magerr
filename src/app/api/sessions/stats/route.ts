import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    
    let sessions
    if (date) {
      // Get sessions for specific date
      const startDate = new Date(date)
      startDate.setHours(0, 0, 0, 0)
      const endDate = new Date(date)
      endDate.setHours(23, 59, 59, 999)
      
      sessions = await db.procrastinationSession.findMany({
        where: {
          startTime: {
            gte: startDate,
            lte: endDate
          }
        }
      })
    } else {
      // Get all sessions for today
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)
      
      sessions = await db.procrastinationSession.findMany({
        where: {
          startTime: {
            gte: today,
            lt: tomorrow
          }
        }
      })
    }

    // Calculate statistics
    const totalDuration = sessions.reduce((sum, session) => sum + (session.duration || 0), 0)
    const sessionCount = sessions.length
    const averageDuration = sessionCount > 0 ? Math.round(totalDuration / sessionCount) : 0
    
    // Group by mood
    const moodStats = sessions.reduce((acc, session) => {
      const mood = session.mood || 'Unknown'
      acc[mood] = (acc[mood] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    // Get hourly distribution
    const hourlyStats = Array(24).fill(0)
    sessions.forEach(session => {
      const hour = new Date(session.startTime).getHours()
      hourlyStats[hour] += (session.duration || 0)
    })

    // Get last 7 days data
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
    sevenDaysAgo.setHours(0, 0, 0, 0)

    const recentSessions = await db.procrastinationSession.findMany({
      where: {
        startTime: {
          gte: sevenDaysAgo,
        },
      },
    })

    const dailyData: Record<string, { totalDuration: number; sessionCount: number }> = {}

    // Initialize map for the last 7 days
    for (let i = 0; i < 7; i++) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateString = d.toISOString().split('T')[0]
      dailyData[dateString] = { totalDuration: 0, sessionCount: 0 }
    }

    // Process sessions and group by day
    recentSessions.forEach(session => {
      const dateString = new Date(session.startTime).toISOString().split('T')[0]
      if (dailyData[dateString]) {
        dailyData[dateString].totalDuration += session.duration || 0
        dailyData[dateString].sessionCount += 1
      }
    })

    const last7Days = Object.keys(dailyData)
      .map(date => ({
        date,
        totalDuration: dailyData[date].totalDuration,
        sessionCount: dailyData[date].sessionCount,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    // Sort recent sessions to get the latest ones for the list
    const sortedRecentSessions = recentSessions.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())

    return NextResponse.json({
      totalDuration,
      sessionCount,
      averageDuration,
      moodStats,
      hourlyStats,
      last7Days,
      sessions: sortedRecentSessions.slice(0, 10) // Return last 10 sessions from the last 7 days
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}