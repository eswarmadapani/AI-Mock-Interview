"use client"

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import dynamic from "next/dynamic";

import QuestionsSections from './_components/QuestionsSections'
const RecordAns = dynamic(() => import('./_components/RecordAns'), { ssr: false });

function StartInterview() {
  const params = useParams()
  const interviewId = params?.interviewid
  const [interviewData, setInterviewData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mockInterview, setMockInterview] = useState(null)
  const [error, setError] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState(new Set());

  useEffect(() => {
    if (!interviewId) {
      setError('No interview ID found in the URL.');
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(`/api/mock-interview/${encodeURIComponent(interviewId)}`);
        const result = await response.json().catch(() => null);
        if (cancelled) return;
        if (!response.ok || !result?.success) {
          setError(result?.error || 'No interview found with this ID.');
          return;
        }
        const interview = result.data;
        setInterviewData(interview);

        let parsedQuestions = null;
        try {
          parsedQuestions = JSON.parse(interview.jsonMockResp);
        } catch {
          setError('Error parsing questions for this interview.');
          return;
        }
        if (Array.isArray(parsedQuestions)) {
          parsedQuestions = { questions: parsedQuestions };
        }
        if (!Array.isArray(parsedQuestions?.questions) || parsedQuestions.questions.length === 0) {
          setError('No questions found for this interview.');
          return;
        }
        setMockInterview(parsedQuestions);

        // Restore already-answered questions so a refresh does not lose progress.
        try {
          const answersResponse = await fetch(`/api/user-answers?mockId=${encodeURIComponent(interviewId)}`);
          const answersResult = await answersResponse.json().catch(() => null);
          if (!cancelled && answersResponse.ok && answersResult?.success) {
            const answeredTexts = new Set((answersResult.data || []).map((a) => a.question));
            const answered = new Set();
            parsedQuestions.questions.forEach((q, index) => {
              if (answeredTexts.has(q.question)) answered.add(index);
            });
            setAnsweredQuestions(answered);
          }
        } catch {
          // Non-fatal: user can still answer; duplicates are replaced server-side.
        }
      } catch (err) {
        console.error('Error fetching interview details:', err);
        if (!cancelled) setError('Error fetching interview details.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true };
  }, [interviewId])

  const questions = mockInterview?.questions || [];

  return (
    <div className="flex min-h-screen items-start justify-center bg-gray-50 dark:bg-gray-900 py-10 px-4">
      <div className="flex flex-col lg:flex-row w-full max-w-5xl gap-8">
        <div className="flex-1 flex flex-col items-start">
          <div className="w-full">
            {loading && <p className="text-lg text-blue-600 dark:text-blue-400">Loading interview details...</p>}
            {error && (
              <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-red-700 text-lg font-semibold my-6 dark:bg-red-900/20 dark:border-red-600 dark:text-red-400">
                {error}
              </div>
            )}
            {interviewData && !error && questions.length > 0 && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow border dark:bg-slate-800 dark:border-slate-600">
                  <h2 className="text-xl font-semibold mb-4 dark:text-slate-100">Interview Questions</h2>
                  <QuestionsSections
                    mockInterview={mockInterview}
                    currentQuestionIndex={currentQuestionIndex}
                    setCurrentQuestionIndex={setCurrentQuestionIndex}
                    answeredQuestions={answeredQuestions}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-start">
          {questions.length > 0 && interviewData && (
            <RecordAns
              questions={questions}
              mockId={interviewData.mockId}
              interviewId={interviewId}
              currentQuestionIndex={currentQuestionIndex}
              setCurrentQuestionIndex={setCurrentQuestionIndex}
              answeredQuestions={answeredQuestions}
              setAnsweredQuestions={setAnsweredQuestions}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default StartInterview
