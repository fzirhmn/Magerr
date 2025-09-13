"use client"

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'

interface ChartsProps {
  stats: {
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
  }
}

const COLORS = ['#6366F1', '#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE', '#EDE9FE']

export default function ProcrastinationCharts({ stats }: ChartsProps) {
  // Prepare data for 7-day chart
  const weekData = stats.last7Days.map(day => ({
    name: new Date(day.date).toLocaleDateString('en', { weekday: 'short' }),
    duration: Math.round(day.totalDuration / 60 * 10) / 10, // Convert to hours with 1 decimal
    sessions: day.sessionCount
  }))

  // Prepare data for hourly chart
  const hourlyData = stats.hourlyStats.map((duration, hour) => ({
    hour: `${hour}:00`,
    duration: Math.round(duration / 60 * 10) / 10
  }))

  // Prepare data for mood chart
  const moodData = Object.entries(stats.moodStats).map(([mood, count]) => ({
    name: mood,
    value: count
  }))

  // Get top 6 hours with most procrastination
  const topHours = hourlyData
    .sort((a, b) => b.duration - a.duration)
    .slice(0, 6)
    .filter(item => item.duration > 0)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 7-Day Trend Chart */}
      <Card className="bg-white shadow-sm border border-gray-200">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium text-gray-900">7-Day Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={weekData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="name" 
                stroke="#6B7280"
                tick={{ fill: '#6B7280', fontSize: 12 }}
              />
              <YAxis 
                stroke="#6B7280"
                tick={{ fill: '#6B7280', fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #E5E7EB',
                  borderRadius: '6px',
                  color: '#1F2937'
                }}
                labelStyle={{ color: '#6B7280' }}
              />
              <Line 
                type="monotone" 
                dataKey="duration" 
                stroke="#6366F1" 
                strokeWidth={2}
                dot={{ fill: '#6366F1', strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5, fill: '#4F46E5' }}
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-2 text-center">
            <p className="text-xs text-gray-600">Hours per day</p>
          </div>
        </CardContent>
      </Card>

      {/* Hourly Distribution Chart */}
      <Card className="bg-white shadow-sm border border-gray-200">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium text-gray-900">Peak Hours</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={topHours}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="hour" 
                stroke="#6B7280"
                tick={{ fill: '#6B7280', fontSize: 12 }}
              />
              <YAxis 
                stroke="#6B7280"
                tick={{ fill: '#6B7280', fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #E5E7EB',
                  borderRadius: '6px',
                  color: '#1F2937'
                }}
                labelStyle={{ color: '#6B7280' }}
              />
              <Bar 
                dataKey="duration" 
                fill="#8B5CF6"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-2 text-center">
            <p className="text-xs text-gray-600">Most active hours</p>
          </div>
        </CardContent>
      </Card>

      {/* Mood Distribution Chart */}
      <Card className="bg-white shadow-sm border border-gray-200">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium text-gray-900">Mood Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={moodData}
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={60}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {moodData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #E5E7EB',
                    borderRadius: '6px',
                    color: '#1F2937'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {moodData.map((item, index) => (
              <Badge 
                key={item.name} 
                variant="secondary"
                className="text-xs"
                style={{ backgroundColor: COLORS[index % COLORS.length] + '20', color: COLORS[index % COLORS.length] }}
              >
                {item.name} ({item.value})
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Insights Card */}
      <Card className="bg-white shadow-sm border border-gray-200">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium text-gray-900">Pattern Insights</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {topHours.length > 0 && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-1">🕒 Peak Hours</h4>
              <p className="text-sm text-gray-600">
                Most active between {topHours[0]?.hour} and {topHours[1]?.hour || topHours[0]?.hour}
              </p>
            </div>
          )}
          
          {stats.averageDuration > 0 && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-1">⏱️ Session Length</h4>
              <p className="text-sm text-gray-600">
                {stats.averageDuration > 30 
                  ? "Long sessions - deep focus mode" 
                  : "Short bursts - productive breaks"}
              </p>
            </div>
          )}
          
          {moodData.length > 0 && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-1">😊 Dominant Mood</h4>
              <p className="text-sm text-gray-600">
                Most common: {moodData.reduce((prev, current) => prev.value > current.value ? prev : current).name}
              </p>
            </div>
          )}
          
          <div className="p-3 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-1">📈 Trend</h4>
            <p className="text-sm text-gray-600">
              {weekData.length > 1 && weekData[weekData.length - 1].duration > weekData[0].duration
                ? "Procrastination increasing this week"
                : weekData.length > 1 && weekData[weekData.length - 1].duration < weekData[0].duration
                ? "Procrastination decreasing - getting focused"
                : "Steady procrastination levels"}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}