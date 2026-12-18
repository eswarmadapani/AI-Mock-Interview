"use client"
import React, { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs';
import Interviewitems from '@/components/Interviewitems';

function InterviewList() {
    const { user } = useUser();
    const email = user?.primaryEmailAddress?.emailAddress;
    const [interviewList, setInterviewList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!email) return;
        let cancelled = false;
        (async () => {
            try {
                const response = await fetch('/api/interviews');
                const result = await response.json().catch(() => null);
                if (cancelled) return;
                if (response.ok && result?.success) {
                    setInterviewList(result.data || []);
                } else {
                    setError(result?.error || 'Failed to load your interviews.');
                }
            } catch (err) {
                console.error('Error fetching interview list:', err);
                if (!cancelled) setError('Failed to load your interviews.');
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => { cancelled = true; };
    }, [email]);

    const handleDeleteInterview = (mockId) => {
        setInterviewList(prev => prev.filter(interview => interview.mockId !== mockId));
    }

    return (
        <div>
            <h2 className='font-medium text-xl mb-5 dark:text-slate-100'>Previous Mock Interviews</h2>
            {loading ? (
                <p className='text-gray-500 dark:text-slate-400'>Loading your interviews...</p>
            ) : error ? (
                <p className='text-red-600 dark:text-red-400'>{error}</p>
            ) : interviewList.length === 0 ? (
                <p className='text-gray-500 dark:text-slate-400'>No interviews yet. Create your first mock interview above.</p>
            ) : (
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
                    {interviewList.map((interview) => (
                        <Interviewitems
                            key={interview.id}
                            interview={interview}
                            onDelete={handleDeleteInterview}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default InterviewList;
