# ArmiAI — Full Architecture & Features

## App Concept
Social media simulation where the user is the only real human. User creates a persona, creates multiple worlds (fandom/scenario), and lives inside AI-powered social networks. Each world is its own isolated social network with its own characters. AI characters post, comment, like, start drama, and evolve relationships — just like real social media.

---

## User Flow

### 1. Landing Page (`/`)
- Hero: "Be anyone in your own world"
- CTA button: "Start Your World" → goes to register

### 2. Auth (`/login`, `/register`)
- Email + password registration
- Login with credentials
- Redirects to onboarding if no persona/world exists, else to timeline

### 3. Onboarding — Step 1: Create Persona (`/onboarding/persona`)
- Input: name, bio (max 500 char), personality traits (select from tags)
- Avatar: pick from preset avatars or upload URL
- Save → redirect to world selection

### 4. Onboarding — Step 2: Choose World (`/onboarding/world`)
- Browse preset scenarios/fandoms OR create custom
- Input: world title, scenario description, fandom (optional)
- User can create multiple worlds (first one during onboarding)
- Save → redirect to follower selection

### 5. Onboarding — Step 3: Pick First Follower (`/onboarding/follower`)
- Show list of AI-generated characters based on chosen world/fandom
- User picks 1 as their first follower
- This character becomes the seed of their social network
- Save → redirect to timeline

### 6. Main App — Timeline (`/` after auth)
- World switcher in sidebar (user can switch between worlds)
- Each world has its own independent timeline, characters, and events
- Social media feed showing posts from:
  - User's own posts
  - AI character posts (auto-generated)
  - Comments and interactions
- Compose box at top
- Sidebar: profile card, world selector, world info, stats, navigation
- Right panel: trending topics, events, drama alerts

---

## Features Breakdown

### Core Features (MVP)

| Feature | Description |
|---------|-------------|
| **Auth System** | Register, login, logout, session persistence |
| **Persona Creation** | Name, bio, personality traits, avatar |
| **World System** | Multiple worlds per user, scenario/fandom selection, world switcher |
| **AI Characters** | NPCs with unique personalities, auto-generated |
| **First Follower** | Pick 1 AI character to start your network |
| **Timeline Feed** | Scrollable feed of posts from user & AI |
| **Compose Post** | User writes posts (max 500 chars) |
| **AI Posts** | AI characters generate posts automatically |
| **Like** | User & AI can like posts |
| **Comment** | User & AI can comment on posts |
| **Follower Growth** | AI followers increase over time based on activity |
| **Profile Page** | View persona stats, posts, follower list |
| **Events System** | AI-generated events: viral moments, drama, conflicts |
| **Relationship Tracking** | AI tracks chemistry between characters |

### AI Character Behaviors
Each AI character has:
- **Name** — thematic to the world/fandom
- **Bio** — background story
- **Personality** — traits that influence their posts (e.g., sarcastic, supportive, dramatic)
- **Relationship Level** — with user (1-10 scale, affects tone of posts)
- **Posting Style** — frequency, topics, tone

### Event Types
| Type | Trigger | Effect |
|------|---------|--------|
| **Viral Post** | User post gets high engagement | +followers, more AI reactions |
| **Drama** | Random or relationship-based | Characters take sides, conflict posts |
| **Relationship Shift** | Interaction patterns | Character becomes friend/rival |
| **Cancelled** | Controversial post | Negative reactions, defense posts |
| **Trending Topic** | Random or story-driven | Characters discuss a topic |

---

## Database Schema (Prisma)

```prisma
// prisma/schema.prisma

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  password      String
  name          String
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  persona       Persona?
  worlds        World[]
  posts         Post[]
  interactions  Interaction[]
}

model Persona {
  id          String   @id @default(cuid())
  name        String
  bio         String
  personality String   // JSON array of traits
  avatarUrl   String?
  userId      String   @unique
  user        User     @relation(fields: [userId], references: [id])
  createdAt   DateTime @default(now())
}

model World {
  id          String   @id @default(cuid())
  title       String
  scenario    String
  fandom      String?
  description String
  isActive    Boolean  @default(false) // currently selected world
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  characters  Character[]
  posts       Post[]
  events      Event[]
  createdAt   DateTime @default(now())

  @@unique([userId, title]) // prevent duplicate world names per user
}

model Character {
  id               String    @id @default(cuid())
  name             String
  bio              String
  personality      String    // JSON traits
  avatarUrl        String?
  worldId          String
  world            World     @relation(fields: [worldId], references: [id])
  isFollower       Boolean   @default(false)
  relationshipLevel Int      @default(1) // 1-10
  lastActiveAt     DateTime?
  createdAt        DateTime  @default(now())
  posts            Post[]
  interactions     Interaction[]
}

model Post {
  id            String   @id @default(cuid())
  content       String
  authorType    String   // "USER" or "AI"
  userId        String?
  user          User?    @relation(fields: [userId], references: [id])
  characterId   String?
  character     Character? @relation(fields: [characterId], references: [id])
  worldId       String
  world         World    @relation(fields: [worldId], references: [id])
  likes         Int      @default(0)
  parentId      String?  // for replies
  parent        Post?    @relation("PostReplies", fields: [parentId], references: [id])
  replies       Post[]   @relation("PostReplies")
  interactions  Interaction[]
  createdAt     DateTime @default(now())
}

model Interaction {
  id          String   @id @default(cuid())
  type        String   // "LIKE", "COMMENT", "REPOST"
  postId      String
  post        Post     @relation(fields: [postId], references: [id])
  userId      String?
  user        User?    @relation(fields: [userId], references: [id])
  characterId String?
  character   Character? @relation(fields: [characterId], references: [id])
  content     String?  // for comments
  createdAt   DateTime @default(now())
}

model Event {
  id          String   @id @default(cuid())
  type        String   // "VIRAL", "DRAMA", "CANCELLED", "RELATIONSHIP", "TRENDING"
  title       String
  description String
  worldId     String
  world       World    @relation(fields: [worldId], references: [id])
  resolved    Boolean  @default(false)
  createdAt   DateTime @default(now())
}
```

---

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/[...nextauth]` | NextAuth login/logout |
| GET | `/api/persona` | Get current user's persona |
| POST | `/api/persona` | Create/update persona |
| GET | `/api/worlds` | Get all user's worlds |
| POST | `/api/worlds` | Create new world |
| GET | `/api/worlds/:id` | Get specific world details |
| PUT | `/api/worlds/:id` | Update world |
| DELETE | `/api/worlds/:id` | Delete world |
| POST | `/api/worlds/:id/activate` | Set world as active |
| GET | `/api/characters` | Get AI characters in world |
| POST | `/api/characters/follower` | Pick first follower |
| GET | `/api/posts` | Get timeline posts (paginated) |
| POST | `/api/posts` | Create new post (triggers AI reactions) |
| POST | `/api/posts/:id/like` | Like a post |
| POST | `/api/posts/:id/comment` | Comment on a post |
| GET | `/api/events` | Get world events |
| POST | `/api/ai/generate` | Trigger AI content generation |

---

## AI Prompts Strategy

### NPC Post Generation
```
You are {character_name}, a {personality} character in the world of {world_scenario}.
Your bio: {character_bio}
Your relationship with the main character: {relationship_level}/10

Generate a social media post (max 280 characters) that:
- Reflects your personality
- Is relevant to the current world/scenario
- Feels like a real social media post (casual, authentic)
- May reference recent events or interactions

Output only the post text, nothing else.
```

### NPC Comment Generation
```
You are {character_name}. You just saw this post by {author}:
"{post_content}"

Your personality: {personality}
Your relationship with {author}: {level}/10

Write a short comment (max 150 characters) that a real person would write on social media.
Be in character. Output only the comment text.
```

### Event Generation
```
World: {world_title} — {world_scenario}
Characters: {character_list_with_personalities}
Recent activity: {recent_posts_summary}

Generate a dramatic social media event. Choose one:
1. A post going viral
2. A conflict between characters
3. A relationship shift
4. A trending topic
5. Someone getting "cancelled"

Output JSON: { "type": "...", "title": "...", "description": "...", "involvedCharacters": [...] }
```

---

## UI Components

### Layout
- **RootLayout** — html/body, font, metadata
- **MainLayout** — sidebar + content area + right panel
- **AuthLayout** — centered card for login/register
- **OnboardingLayout** — step indicator + form area

### Components List
```
components/
├── ui/
│   ├── Button.tsx          # Primary, secondary, ghost variants
│   ├── Input.tsx           # Text input with label & error
│   ├── Textarea.tsx        # Multi-line input
│   ├── Card.tsx            # Container with border/shadow
│   ├── Modal.tsx           # Overlay dialog
│   ├── Avatar.tsx          # User/character avatar circle
│   ├── Badge.tsx           # Status/label badges
│   ├── Loader.tsx          # Loading spinner
│   └── Toast.tsx           # Notification toasts
├── timeline/
│   ├── Feed.tsx            # Scrollable post list
│   ├── PostCard.tsx        # Individual post display
│   ├── ComposeBox.tsx      # Write new post
│   ├── CommentSection.tsx  # Comments under a post
│   └── LikeButton.tsx      # Like interaction
├── onboarding/
│   ├── PersonaForm.tsx     # Create persona form
│   ├── WorldPicker.tsx     # Browse/select world
│   ├── FollowerPicker.tsx  # Pick first follower
│   └── StepIndicator.tsx   # Onboarding progress bar
├── sidebar/
│   ├── ProfileCard.tsx     # User persona summary
│   ├── WorldSwitcher.tsx   # Dropdown to switch between worlds
│   ├── WorldInfo.tsx       # Current world details
│   ├── StatsPanel.tsx      # Follower count, posts, etc.
│   └── Navigation.tsx      # Nav links
├── events/
│   ├── EventCard.tsx       # Event display
│   ├── DramaAlert.tsx      # Drama notification
│   └── TrendingTopics.tsx  # Trending sidebar
└── shared/
    ├── Navbar.tsx          # Top navigation
    ├── PageHeader.tsx      # Page title + actions
    └── EmptyState.tsx      # No content placeholder
```

---

## Page Routing

```
app/
├── page.tsx                    # Landing page (if not logged in) or Timeline (if logged in)
├── layout.tsx                  # Root layout
├── login/page.tsx              # Login form
├── register/page.tsx           # Register form
├── onboarding/
│   ├── layout.tsx              # Onboarding step layout
│   ├── persona/page.tsx        # Step 1: Create persona
│   ├── world/page.tsx          # Step 2: Choose world
│   └── follower/page.tsx       # Step 3: Pick first follower
├── worlds/
│   ├── page.tsx                # World list/management
│   └── [id]/page.tsx           # World detail view
├── profile/page.tsx            # User profile page
├── events/page.tsx             # World events page
└── api/
    ├── auth/
    │   ├── register/route.ts
    │   └── [...nextauth]/route.ts
    ├── persona/route.ts
    ├── world/route.ts
    ├── characters/
    │   ├── route.ts
    │   └── follower/route.ts
    ├── posts/
    │   ├── route.ts
    │   └── [id]/
    │       ├── like/route.ts
    │       └── comment/route.ts
    ├── events/route.ts
    └── ai/
        └── generate/route.ts
```

---

## Styling Approach
- Tailwind CSS with custom theme colors
- Dark mode by default (social media feel)
- Color palette: deep blue/gray background, accent purple/blue
- Mobile-first responsive design
- Smooth transitions and hover effects
- Glassmorphism cards for modern look

---

## Implementation Order

### Phase 1: Foundation
1. Initialize Next.js project
2. Install dependencies (prisma, nextauth, tailwind, openai)
3. Setup Prisma schema & migrate
4. Setup NextAuth with credentials provider
5. Create .env file
6. Create base layout & UI components

### Phase 2: Onboarding
7. Build persona creation form
8. Build world selection page
9. Build follower picker page
10. Connect onboarding flow with API routes

### Phase 3: Timeline
11. Build timeline feed component
12. Build compose box
13. Build post card component
14. Build like & comment interactions
15. Connect to API routes

### Phase 4: AI Engine
16. Setup OpenAI-compatible client
17. Create AI system prompts for NPCs
18. Implement NPC post generation
19. Implement NPC comment generation
20. Implement async AI reactions to user posts

### Phase 5: Events & Polish
21. Implement event generation
22. Build events page & sidebar
23. Add follower growth logic
24. Add relationship tracking
25. Polish UI, loading states, error handling

### Phase 6: Final
26. Profile page
27. Responsive design pass
28. Testing & bug fixes
