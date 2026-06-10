# ArmiAI — Project Context

## What Is This?
A web-based social media simulation app inspired by StatusAI (statusai.com). Users create a persona, create multiple AI-powered worlds (fandom/scenario), and interact with AI-generated characters that act like social media users. The user is the only real human — everyone else is AI.

## Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Database:** SQLite via Prisma ORM
- **Auth:** NextAuth.js (credentials provider)
- **Styling:** Tailwind CSS
- **AI:** OpenAI-compatible API (configurable router endpoint)

## Key Commands
```bash
npm run dev          # Start dev server (localhost:3000)
npx prisma migrate   # Run database migrations
npx prisma studio    # Open Prisma Studio (DB viewer)
npx prisma generate  # Regenerate Prisma client
npm run build        # Production build
npm run lint         # Run ESLint
```

## Project Structure
```
ArmiAI/
├── prisma/schema.prisma        # Database schema
├── src/
│   ├── app/
│   │   ├── (auth)/              # Login, Register pages
│   │   ├── (onboarding)/        # Persona, World, Follower setup
│   │   ├── (main)/              # Timeline, Profile, Events (main app)
│   │   ├── api/                 # API routes
│   │   ├── layout.tsx           # Root layout
│   │   └── page.tsx             # Landing page
│   ├── components/
│   │   ├── timeline/            # Feed, Post, ComposeBox
│   │   ├── onboarding/          # PersonaForm, WorldPicker, FollowerPicker
│   │   ├── ui/                  # Button, Input, Card, Modal
│   │   └── shared/              # Navbar, Sidebar, Avatar
│   ├── lib/
│   │   ├── prisma.ts            # Prisma client singleton
│   │   ├── auth.ts              # NextAuth config
│   │   ├── ai.ts                # OpenAI-compatible client
│   │   └── prompts.ts           # AI system prompts for NPCs
│   └── types/                   # TypeScript type definitions
├── public/                      # Static assets
├── .env                         # Environment variables
├── PROJECT.md                   # Full architecture & features doc
├── PROGRESS.md                  # Implementation progress tracker
└── AGENTS.md                    # This file — session context
```

## Database Models
- **User** — auth credentials, linked to 1 Persona & many Worlds
- **Persona** — user's character (name, bio, personality, avatar)
- **World** — many per user, has scenario/fandom, contains AI characters
- **Character** — AI NPCs in a world, each with personality & relationship level
- **Post** — timeline posts, can be from USER or AI character
- **Interaction** — likes, comments, reposts (from user or AI)
- **Event** — world events: viral, drama, relationship shifts

## AI Integration
- Uses OpenAI-compatible API (configurable base URL, model, API key)
- AI generates: NPC posts, NPC comments, NPC reactions, world events
- Each NPC has a system prompt based on their personality for consistent behavior
- AI calls are async — user posts first, then AI characters react

## Conventions
- Server Components by default, Client Components only when needed (`"use client"`)
- API routes in `src/app/api/` follow REST conventions
- Prisma for all DB access, no raw SQL
- Tailwind for all styling, no custom CSS files
- Components use PascalCase, files use kebab-case
- All user-facing text in English (can add i18n later)

## Environment Variables (.env)
```
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
AI_API_KEY="your-openai-compatible-api-key"
AI_BASE_URL="https://your-router-url/v1"
AI_MODEL="model-name"
```

## Reference
- Inspired by: https://www.statusai.com/
- Concept: "Sims but Social Media" — user is main character in an AI social network
- Multiple worlds per user, AI characters are followers/friends that post, comment, and create drama
