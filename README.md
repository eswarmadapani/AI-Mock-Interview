# AI Mock Interview Application

A Next.js application that helps users prepare for job interviews by generating personalized interview questions using AI.

## Project Structure

The project has been restructured with clear separation between frontend and backend concerns:

```
ai-mock-interview/
├── app/                      # Next.js app directory (frontend pages + API routes)
│   ├── (auth)/              # Authentication pages
│   ├── api/                 # API routes (backend endpoints)
│   ├── dashboard/           # Main dashboard pages
│   ├── interview/           # Interview pages
│   ├── layout.js            # Root layout
│   └── page.js              # Home page
├── frontend/                # Frontend-specific code
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # Base UI components
│   │   ├── AddNewInterview.jsx
│   │   ├── Header.jsx
│   │   ├── Interviewitems.jsx
│   │   ├── InterviewList.jsx
│   │   ├── QuestionsSections.jsx
│   │   ├── RecordAns.jsx
│   │   └── ThemeToggle.jsx
│   ├── contexts/            # React contexts
│   │   └── ThemeContext.js
│   └── lib/                 # Frontend utilities
│       └── utils.js
├── backend/                 # Backend-specific code
│   ├── services/            # Business logic
│   │   ├── ai/             # AI services
│   │   │   └── GeminiAi.js
│   │   ├── database/       # Database operations
│   │   │   └── db.js
│   │   └── gmail/          # Gmail integration
│   │       └── gmailService.js
│   └── models/              # Database schemas
│       └── schema.js
├── shared/                  # Shared code
│   ├── types/              # TypeScript types
│   ├── constants/          # Shared constants
│   └── utils/              # Shared utilities
├── config/                  # Configuration files
│   ├── drizzle.config.js   # Database configuration
│   ├── tailwind.config.js  # Tailwind CSS configuration
│   └── postcss.config.mjs  # PostCSS configuration
├── public/                  # Static assets
├── middleware.js            # Next.js middleware
├── next.config.mjs          # Next.js configuration
├── tsconfig.json            # TypeScript configuration
├── jsconfig.json            # JavaScript configuration
└── package.json             # Dependencies and scripts

## Features

- 🔐 Clerk Authentication
- 🤖 AI-powered interview question generation using Google Gemini
- 📝 Interactive interview form
- 🎨 Modern UI with Tailwind CSS
- 🌙 Dark mode support
- 📊 Interview feedback and rating system
- 🎥 Webcam integration for practice interviews

## Technologies Used

- **Next.js 15** - React framework
- **Clerk** - Authentication
- **Google Gemini AI** - AI question generation
- **Tailwind CSS** - Styling
- **Radix UI** - UI components
- **Drizzle ORM** - Database ORM
- **Neon Database** - PostgreSQL database

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Clerk account and API keys
- Google Gemini API key
- Neon Database instance

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
DATABASE_URL=your_neon_database_url
NEXT_PUBLIC_DRIZZLE_DB_URL=your_neon_database_url
```

3. Set up the database:
```bash
npm run db:push
```

4. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push database schema changes
- `npm run db:studio` - Open Drizzle Studio for database management

## API Routes

- `GET/POST /api/interviews` - Manage interview sessions
- `GET/POST /api/user-answers` - Store and retrieve user answers
- `DELETE /api/mock-interview/[mockId]` - Delete interview sessions
- `GET /api/gmail-recordings` - Gmail integration for recordings
- `GET /api/demo` - Demo endpoint showing all functionality
- `GET /api/db-test` - Test database connection

## Key Changes in Restructuring

1. **Clear Separation**: Frontend and backend code are now in separate directories
2. **Centralized Services**: All business logic (AI, database, Gmail) is in `backend/services/`
3. **Shared Code**: Common types, constants, and utilities are in `shared/`
4. **Component Organization**: UI components are organized in `frontend/components/`
5. **Configuration**: All configuration files are in `config/`
6. **Path Aliases**: Updated import paths to use `@/` aliases for cleaner imports

## Import Path Changes

The restructuring introduced the following import path changes:

- `../utils/db` → `@/services/database/db`
- `../utils/schema` → `@/models/schema`
- `../utils/GeminiAi` → `@/services/ai/GeminiAi`
- `../components/...` → `@/components/...`
- `../contexts/...` → `@/contexts/...`

## Development Workflow

1. **Frontend Development**: Work on components in `frontend/components/` and pages in `app/`
2. **Backend Development**: Work on services in `backend/services/` and API routes in `app/api/`
3. **Database Changes**: Update schema in `backend/models/schema.js` and run `npm run db:push`
4. **Configuration**: Modify files in `config/` directory

## License

This project is for educational purposes.
