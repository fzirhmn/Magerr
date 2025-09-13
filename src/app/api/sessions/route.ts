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
        },
        orderBy: {
          startTime: 'desc'
        }
      })
    } else {
      // Get all sessions
      sessions = await db.procrastinationSession.findMany({
        orderBy: {
          startTime: 'desc'
        },
        take: 50 // Limit to last 50 sessions
      })
    }

    return NextResponse.json({ sessions })
  } catch (error) {
    console.error('Error fetching sessions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { taskDescription, mood, duration } = body

    if (!duration || duration < 0) {
      return NextResponse.json(
        { error: 'Invalid duration' },
        { status: 400 }
      )
    }

    const startTime = new Date()
    const endTime = new Date(startTime.getTime() + duration * 1000)

    const session = await db.procrastinationSession.create({
      data: {
        startTime,
        endTime,
        duration: Math.floor(duration / 60), // Convert to minutes
        taskDescription: taskDescription || 'Untitled Procrastination',
        mood: mood || 'Unknown'
      }
    })

    return NextResponse.json({ session })
  } catch (error) {
    console.error('Error creating session:', error)
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    )
  }
}