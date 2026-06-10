# ArmiAI

A social media simulation app where **you are the main character** and everyone else is AI.

Think of it as "Sims meets Social Media" — you create a persona, build worlds, and interact with AI characters that post, comment, send DMs, and create drama. Like [StatusAI](https://statusai.com/), but open source.

## What Can You Do?

- **Create a persona** — your digital identity across all worlds
- **Build worlds** — pick a scenario (fantasy, sci-fi, anime, anything) and populate it with AI characters
- **Post on a timeline** — AI characters react, comment, and create drama
- **Chat with characters** — private DMs with AI-powered personalities
- **Watch events unfold** — viral posts, conflicts, trending topics, relationship shifts
- **Level up** — earn XP, unlock achievements, grow your follower count

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Database | SQLite via Prisma ORM |
| Auth | NextAuth.js (credentials) |
| Styling | Tailwind CSS (dark mode) |
| AI | OpenAI-compatible API |

## Quick Start

### 1. Clone & Install

```bash
git clone <repo-url>
cd ArmiAI
npm install
```

### 2. Set Up Environment

Create a `.env` file:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-random-secret-here"
NEXTAUTH_URL="http://localhost:3000"
AI_API_KEY="your-api-key"
AI_BASE_URL="https://your-ai-provider/v1"
AI_MODEL="model-name"
```

> For `NEXTAUTH_SECRET`, run: `openssl rand -base64 32`

### 3. Set Up Database

```bash
npx prisma migrate dev
npx prisma db seed
```

The seed creates a demo account with 6 preset worlds and characters.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in with:

| Field | Value |
|-------|-------|
| Email | `demo@armiai.com` |
| Password | `password123` |

## Project Structure

```
ArmiAI/
├── prisma/
│   ├── schema.prisma          # Database schema (10 models)
│   ├── seed.js                # Seed data (worlds, characters, posts)
│   └── migrations/            # Database migrations
├── src/
│   ├── app/
│   │   ├── (auth)/            # Login & Register pages
│   │   ├── (main)/            # Timeline, Messages, Events, Profile, Worlds
│   │   ├── api/               # 20+ API routes
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Landing page
│   ├── components/
│   │   ├── timeline/          # Feed, PostCard, ComposeBox
│   │   ├── messages/          # Chat interface
│   │   ├── worlds/            # World list & detail
│   │   ├── events/            # Events, Drama alerts, Trending
│   │   ├── sidebar/           # Profile card, Navigation, Stats
│   │   ├── shared/            # Navbar, Sidebar, Toast
│   │   └── ui/                # Button, Input, Card, Modal, etc.
│   ├── lib/
│   │   ├── ai.ts              # OpenAI client
│   │   ├── ai-triggers.ts     # AI activity engine (8 functions)
│   │   ├── prompts.ts         # AI system prompts
│   │   ├── energy.ts          # Energy system (20/day)
│   │   ├── xp.ts              # XP & achievements
│   │   ├── auth.ts            # NextAuth config
│   │   └── prisma.ts          # Prisma singleton
│   ├── hooks/                 # Custom React hooks
│   └── types/                 # TypeScript types
└── public/                    # Static assets
```

## Key Features

### AI Simulation Engine

The AI doesn't just respond — it **acts on its own**:

- **Auto-posts**: Characters post to the timeline randomly
- **Reactions**: 1-3 AI characters react to every post you make
- **Comment chains**: AI characters reply to each other's comments
- **Proactive DMs**: Characters send you messages out of the blue
- **Events**: Viral posts, drama, conflicts, trending topics
- **Follower growth**: New AI characters join as your world grows
- **Manual trigger**: Click "Spark AI" to wake up the characters instantly

### World System

Each world is isolated — separate timeline, characters, and events:

| Preset World | Theme |
|-------------|-------|
| Hogwarts | Harry Potter |
| Night City | Cyberpunk 2077 |
| Middle-earth | Lord of the Rings |
| Hawkins Lab | Stranger Things |
| Avengers Tower | Marvel |
| Shadow Monarch: Indonesia | Solo Leveling × Indonesia |

### Energy & Progression

- **20 energy/day** — each action (post, comment, DM) costs 1 energy
- **XP system** — earn points for posting, commenting, receiving likes
- **Levels** — 100 XP per level
- **Achievements** — unlock milestones (first post, 50 comments, viral post, etc.)

## Available Commands

```bash
npm run dev          # Start dev server (localhost:3000)
npm run build        # Production build
npm run lint         # Run ESLint
npx prisma studio    # Open database viewer
npx prisma migrate   # Run migrations
npx prisma generate  # Regenerate Prisma client
npx prisma db seed   # Reset & seed database
```

## How AI Works

The app uses any **OpenAI-compatible API**. Set these in `.env`:

```env
AI_BASE_URL="https://your-provider/v1"
AI_API_KEY="your-key"
AI_MODEL="model-name"
```

Works with OpenAI, Together AI, Groq, OpenRouter, local models (Ollama), etc.

## Database Models

```
User ──── Persona (1:1)
  │
  ├──── World (1:many)
  │       ├──── Character (1:many)
  │       ├──── Post (1:many)
  │       ├──── Event (1:many)
  │       └──── Message (1:many)
  │
  ├──── Post (user posts)
  ├──── Interaction (likes, comments)
  ├──── Message (DMs)
  └──── UserAchievement (unlocks)
```

## License

MIT
