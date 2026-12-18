// Shared type definitions for the AI Mock Interview application

export const MockInterviewSchema = {
  id: 'number',
  mockId: 'string',
  jsonMockResp: 'string', // JSON string
  jobPosition: 'string',
  jobDesc: 'string',
  jobExperience: 'string',
  createdBy: 'string',
  createdAt: 'string'
};

export const UserAnswersSchema = {
  id: 'number',
  mockIdRef: 'string',
  question: 'string',
  userAnswer: 'string',
  geminiFeedback: 'string',
  rating: 'number',
  audioUrl: 'string',
  videoUrl: 'string',
  gmailRecordingId: 'string',
  createdAt: 'date',
  updatedAt: 'date'
};

export const InterviewQuestionSchema = {
  question: 'string',
  answer: 'string'
};

export const FeedbackSchema = {
  rating: 'number',
  feedback: 'string'
};
