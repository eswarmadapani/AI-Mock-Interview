// Shared constants for the AI Mock Interview application

export const API_ROUTES = {
  INTERVIEWS: '/api/interviews',
  MOCK_INTERVIEW: '/api/mock-interview',
  USER_ANSWERS: '/api/user-answers',
  GMAIL_RECORDINGS: '/api/gmail-recordings',
  DEMO: '/api/demo',
  DB_TEST: '/api/db-test',
  TEST: '/api/test'
};

export const GEMINI_MODELS = [
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-2.0-flash-exp'
];

export const FEEDBACK_RATING = {
  MIN: 1,
  MAX: 10
};

export const DEFAULT_QUESTIONS_COUNT = 5;

export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system'
};
