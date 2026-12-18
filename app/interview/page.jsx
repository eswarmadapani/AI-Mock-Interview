"use client"

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useUser } from '@clerk/nextjs'
import InterviewDetail from '@/components/InterviewDetail'

function Interview() {
  const [interviewData, setInterviewData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user, isLoaded } = useUser()
  const email = user?.primaryEmailAddress?.emailAddress

  useEffect(() => {
    if (!isLoaded) return
    if (!email) {
      setLoading(false)
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        const response = await fetch('/api/interviews')
        const result = await response.json().catch(() => null)
        if (cancelled) return
        if (response.ok && result?.success) {
          // API returns newest first, so the first row is the latest interview.
          setInterviewData(result.data?.[0] || null)
        } else {
          setError(result?.error || 'Failed to load your latest interview.')
        }
      } catch (err) {
        console.error('Error fetching latest interview:', err)
        if (!cancelled) setError('Failed to load your latest interview.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [email, isLoaded])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen dark:bg-gray-900">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-slate-300">Loading interview...</p>
        </div>
      </div>
    )
  }

  if (!interviewData) {
    return (
      <div className="flex items-center justify-center min-h-screen dark:bg-gray-900">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2 dark:text-slate-100">No Interview Found</h2>
          <p className="text-gray-600 mb-4 dark:text-slate-300">{error || 'Please create an interview first.'}</p>
          <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white">
            <Link href="/dashboard">Go to Dashboard</Link>
          </Button>
        </div>
      </div>
    )
  }

  return <InterviewDetail interviewData={interviewData} />
}

export default Interview
