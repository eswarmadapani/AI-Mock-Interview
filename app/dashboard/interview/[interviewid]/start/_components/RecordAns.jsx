"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { CheckCircle2, Mic, MicOff, Save, Send, Video, VideoOff } from "lucide-react";

function RecordAns({
  questions = [],
  mockId,
  interviewId,
  jobPosition = "",
  difficulty = "Mid-Level",
  currentQuestionIndex,
  setCurrentQuestionIndex,
  answeredQuestions,
  setAnsweredQuestions,
  scratchpad = "",
}) {
  const router = useRouter();
  const [userAnswer, setUserAnswer] = useState("");
  const [interimText, setInterimText] = useState("");
  const [recording, setRecording] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [lastEvaluation, setLastEvaluation] = useState(null);
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);
  const isRecordingRef = useRef(false);

  const stopSpeech = useCallback(() => {
    isRecordingRef.current = false;
    setRecording(false);
    setInterimText("");
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
    }
  }, []);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)
    ) {
      setSpeechSupported(true);
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        let finalChunk = "";
        let interimChunk = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalChunk += transcript + " ";
          } else {
            interimChunk += transcript;
          }
        }
        setInterimText(interimChunk);
        if (finalChunk.trim()) {
          setUserAnswer((prev) => `${prev} ${finalChunk}`.trim());
        }
      };

      recognition.onerror = (event) => {
        if (event.error === "audio-capture") {
          setError("Microphone not accessible. You can still type your answer below.");
          stopSpeech();
        } else if (event.error !== "no-speech" && event.error !== "aborted") {
          setError(`Speech recognition: ${event.error}`);
        }
      };

      recognition.onend = () => {
        if (isRecordingRef.current) {
          try {
            recognition.start();
          } catch {
            // ignore restart errors
          }
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  useEffect(() => {
    // Reset draft when switching questions
    setUserAnswer("");
    setInterimText("");
    setLastEvaluation(null);
    setError("");
    stopSpeech();
  }, [currentQuestionIndex, stopSpeech]);

  const toggleRecording = () => {
    setError("");
    if (!speechSupported || !recognitionRef.current) {
      setError("Speech-to-text is not supported in this browser. Type your answer below.");
      return;
    }

    if (recording) {
      stopSpeech();
    } else {
      try {
        isRecordingRef.current = true;
        setRecording(true);
        recognitionRef.current.start();
      } catch (err) {
        isRecordingRef.current = false;
        setRecording(false);
        setError("Could not start microphone. Check browser permissions or type below.");
      }
    }
  };

  const handleAppendScratchpad = () => {
    if (!scratchpad.trim()) {
      toast.error("Your scratchpad is empty.");
      return;
    }
    setUserAnswer((prev) =>
      prev.trim() ? `${prev.trim()}\n\n[Code/Notes]\n${scratchpad.trim()}` : scratchpad.trim()
    );
    toast.success("Scratchpad notes appended to your answer.");
  };

  const handleSaveAnswer = async () => {
    if (recording) {
      stopSpeech();
    }

    const trimmed = userAnswer.trim();
    if (!trimmed) {
      setError("Please record or type an answer before saving.");
      return;
    }

    const currentQ = questions[currentQuestionIndex];
    if (!currentQ?.question) return;

    setProcessing(true);
    setError("");

    try {
      const response = await fetch("/api/user-answers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mockIdRef: mockId,
          question: currentQ.question,
          expectedAnswer: currentQ.answer || "",
          jobPosition,
          difficulty,
          userAnswer: trimmed,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to save answer.");
      }

      setAnsweredQuestions((prev) => new Set([...prev, currentQuestionIndex]));
      setLastEvaluation(result.feedback || null);
      toast.success(`Answer saved! Score: ${result.feedback?.rating ?? "-"}/10`);
    } catch (err) {
      console.error("Error saving answer:", err);
      setError(err.message || "Failed to save answer.");
      toast.error("Could not save answer.");
    } finally {
      setProcessing(false);
    }
  };

  const allAnswered = questions.length > 0 && answeredQuestions.size >= questions.length;
  const wordCount = userAnswer.trim() ? userAnswer.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-4">
      {/* Webcam Card */}
      <div className="grok-panel overflow-hidden p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[12px] font-semibold text-[var(--grok-text-primary)]">
            Candidate Camera
          </span>
          <button
            type="button"
            onClick={() => setCameraOn((prev) => !prev)}
            className="grok-btn-secondary px-3 py-1 text-[12px]"
          >
            {cameraOn ? <VideoOff className="h-3.5 w-3.5" /> : <Video className="h-3.5 w-3.5" />}
            {cameraOn ? "Hide Camera" : "Show Camera"}
          </button>
        </div>

        <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-[12px] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)]">
          {cameraOn ? (
            <Webcam mirrored audio={false} className="h-full w-full object-cover" />
          ) : (
            <div className="text-center text-[var(--grok-text-tertiary)]">
              <VideoOff className="mx-auto mb-1.5 h-6 w-6" />
              <p className="text-[12px]">Camera hidden</p>
            </div>
          )}

          {recording && (
            <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--grok-danger)] px-2.5 py-1 text-[11px] font-semibold text-white">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
              Listening...
            </div>
          )}
        </div>
      </div>

      {/* Answer Input & Controls */}
      <div className="grok-panel p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleRecording}
              className={
                recording
                  ? "inline-flex items-center gap-1.5 rounded-full bg-[var(--grok-danger)] px-3.5 py-1.5 text-[12px] font-medium text-white transition-opacity hover:opacity-90"
                  : "grok-btn-primary px-3.5 py-1.5 text-[12px]"
              }
            >
              {recording ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
              {recording ? "Stop Recording" : "Record Voice"}
            </button>

            {scratchpad.trim() && (
              <button
                type="button"
                onClick={handleAppendScratchpad}
                className="grok-btn-secondary px-3 py-1.5 text-[12px]"
              >
                + Append Notes
              </button>
            )}
          </div>

          <span className="font-mono text-[12px] text-[var(--grok-text-tertiary)]">
            {wordCount} {wordCount === 1 ? "word" : "words"}
          </span>
        </div>

        <textarea
          rows={5}
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          placeholder="Speak using 'Record Voice' or type/edit your answer directly here..."
          className="w-full rounded-[12px] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] p-3.5 text-[14px] leading-[22px] text-[var(--grok-text-primary)] placeholder:text-[var(--grok-text-tertiary)] focus:border-[var(--grok-border-primary)] focus:outline-none"
        />

        {interimText && (
          <p className="mt-1.5 text-[12px] italic text-[var(--grok-text-tertiary)]">
            Hearing: {interimText}
          </p>
        )}

        {error && (
          <p className="mt-2 rounded-[10px] border border-[var(--grok-danger)]/30 bg-[var(--grok-surface-elevated)] px-3 py-2 text-[12px] text-[var(--grok-danger)]">
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleSaveAnswer}
            disabled={processing}
            className="grok-btn-primary flex-1 px-4 py-2.5 text-[13px] disabled:opacity-50"
          >
            {processing ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[var(--grok-btn-primary-text)] border-t-transparent" />
                Evaluating with AI...
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                Save &amp; Evaluate Answer
              </>
            )}
          </button>

          {currentQuestionIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
              className="grok-btn-secondary px-4 py-2.5 text-[13px]"
            >
              Skip / Next
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => router.push(`/dashboard/interview/${interviewId}/feedback`)}
            className={
              allAnswered
                ? "inline-flex items-center gap-1.5 rounded-full bg-[var(--grok-accent)] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[var(--grok-accent-hover)]"
                : "grok-btn-secondary px-4 py-2.5 text-[13px]"
            }
          >
            <Send className="h-3.5 w-3.5" />
            Finish &amp; View Report
          </button>
        </div>

        {/* Instant Evaluation Snapshot */}
        {lastEvaluation && (
          <div className="mt-4 rounded-[12px] border border-[var(--grok-success)]/30 bg-[var(--grok-surface-elevated)] p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--grok-success)]">
                <CheckCircle2 className="h-4 w-4" />
                Answer Evaluated
              </span>
              <span className="font-mono text-[14px] font-semibold text-[var(--grok-success)]">
                {lastEvaluation.rating}/10
              </span>
            </div>
            <p className="mt-1.5 text-[13px] leading-[20px] text-[var(--grok-text-secondary)]">
              {lastEvaluation.feedback}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default RecordAns;
