# Plan: Ollama Gateway — Multi-Node Support

## Context

Currently, ArmiAI connects to a single Ollama instance via a user-configured URL stored in `config.yaml` under `ollama.url`. This limits users who run multiple Ollama instances across different machines (e.g., a gaming PC with a GPU and a home server). The goal is to introduce a **Gateway** that acts as a single entry point, routing API requests to the correct Ollama node based on which node hosts the requested model.

**Key constraint**: OpenCode (the CLI tool) is configured with a single API base URL. The Gateway must expose an OpenAI-compatible endpoint so OpenCode talks to one URL, and the Gateway handles routing behind the scenes.

## Current Architecture

- **Config**: `config.yaml` stores `ollama.url` (single string)
- **Frontend API routes** (Next.js):
  - `POST /api/ollama` — tests connection to a single Ollama instance
  - `GET /api/ollama/models` — lists models from a single Ollama instance
- **Frontend components**:
  - `OllamaStatus` — shows connection status to a single instance
  - `useOllamaModels` hook — fetches models from one instance
  - `useOllamaHealth` hook — tests connection to one instance
  - Settings page — single "Ollama URL" input field
- **Gateway API** (`/api/gateway/`):
  - Handles OpenAI-compatible chat completions, embeddings, etc.
  - Currently only targets a single Ollama instance via `CONFIG.ollama.url`

## Design

### 1. Database Schema — `ollama_nodes` table

Add a new Prisma model to store multiple Ollama nodes:

```prisma
model OllamaNode {
  id             String    @id @default(cuid())
  name           String    // Display name, e.g. "Gaming PC", "Home Server"
  url            String    // e.g. "http://192.168.1.100:11434"
  authToken      String?   // Optional API key / auth token
  isDefault      Boolean   @default(false) // Fallback node when model not found on any specific node
  status         String    @default("unknown") // "online", "offline", "unknown"
  lastCheck      DateTime? // Last health check timestamp
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
}
```

- Exactly one node should be marked `isDefault = true` (enforced in application logic).
- Run `npx prisma migrate dev --name add_ollama_nodes` to generate migration.

### 2. API Routes

#### 2a. Node CRUD — `src/app/api/ollama/nodes/route.ts`

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/ollama/nodes` | List all nodes |
| `POST` | `/api/ollama/nodes` | Create a new node |

#### 2b. Single Node Operations — `src/app/api/ollama/nodes/[id]/route.ts`

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/ollama/nodes/:id` | Get a single node |
| `PUT` | `/api/ollama/nodes/:id` | Update a node |
| `DELETE` | `/api/ollama/nodes/:id` | Delete a node |

#### 2c. Node Health Check — `src/app/api/ollama/nodes/[id]/test/route.ts`

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/ollama/nodes/:id/test` | Test connection to a specific node, update `status` and `lastCheck` |

#### 2d. Node Models — `src/app/api/ollama/nodes/[id]/models/route.ts`

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/ollama/nodes/:id/models` | List models available on a specific node |

#### 2e. Aggregated Models — `src/app/api/ollama/models/route.ts` (modify existing)

Update the existing `/api/ollama/models` route to:
- Query all nodes from DB
- Fetch models from each node in parallel
- Return a unified list with node info: `{ models: [...], nodeModels: { nodeId: [models] } }`

#### 2f. Gateway Proxy — Modify `src/app/api/gateway/[...path]/route.ts`

This is the **core change**. The existing gateway catch-all route needs to be updated:

**Model routing logic** (in `resolveNode()`):
1. Parse the `model` field from the incoming request body
2. Query `ollama_nodes` table for all nodes
3. Check which node has the requested model (use a cached model→node mapping, refreshed periodically)
4. If found, route to that node's URL
5. If not found on any specific node, route to the `isDefault` node
6. If no default node, return 503

**Caching**: Build an in-memory `Map<modelName, nodeId>` that is refreshed:
- On node CRUD operations
- On explicit refresh
- Every 5 minutes (configurable TTL)

**Auth forwarding**: If a node has an `authToken`, attach it as `Authorization: Bearer <token>` in the proxied request.

### 3. Frontend Changes

#### 3a. Settings Page — `src/app/settings/page.tsx`

Replace the single "Ollama URL" section with a **Node Management** section:

- **Table/List of nodes**: Each row shows name, URL, status indicator (green/red/gray), default badge, action buttons (edit, delete, test)
- **Add Node button**: Opens a modal/form with fields: name, URL, auth token (optional), is default (checkbox)
- **Edit Node**: Same form, pre-filled
- **Default node selector**: Radio button or "Set as default" button (only one can be default)
- **Bulk health check**: "Test All" button to check all nodes at once

UI flow:
```
┌─────────────────────────────────────────────────┐
│  Ollama Nodes                          [+ Add]  │
├─────────────────────────────────────────────────┤
│  🟢 Gaming PC       http://192.168.1.5:11434   │
│     [Default] [Test] [Edit] [Delete]            │
│                                                  │
│  🔴 Home Server     http://192.168.1.10:11434  │
│     [Set Default] [Test] [Edit] [Delete]        │
│                                                  │
│  🟢 Workstation     http://10.0.0.5:11434      │
│     [Set Default] [Test] [Edit] [Delete]        │
├─────────────────────────────────────────────────┤
│  [Test All]                                      │
└─────────────────────────────────────────────────┘
```

#### 3b. Config Changes — `src/lib/config.ts` + `config.example.yaml`

- Add `ollama.gateway_port` config option (default: 4771) — the port the Gateway listens on
- Add `ollama.gateway_host` config option (default: "0.0.0.0") — the host to bind to
- Keep `ollama.url` as a fallback/legacy option (if set, it becomes the default node automatically)

Update `config.example.yaml`:
```yaml
ollama:
  url: 'http://127.0.0.1:11434'  # Legacy: single instance (used as default node if no DB nodes exist)
  gateway_port: 4771
  gateway_host: '0.0.0.0'
```

#### 3c. OllamaStatus Component — `src/components/OllamaStatus.tsx`

Update to show multi-node status:
- Query `/api/ollama/nodes` instead of `/api/ollama`
- Show a summary: "3 nodes: 2 online, 1 offline"
- Expandable detail showing each node's status

#### 3d. useOllamaModels Hook — `src/hooks/useOllamaModels.ts`

Update to work with the new aggregated endpoint:
- Fetch from `/api/ollama/models` (which now returns models from all nodes)
- Optionally add node filter parameter

#### 3e. useOllamaHealth Hook — `src/hooks/useOllamaHealth.ts`

Update to support testing individual nodes or all nodes:
- Accept optional `nodeId` parameter
- If provided, test that specific node via `/api/ollama/nodes/:id/test`
- If not provided, test all nodes

### 4. Gateway Startup Script

Update `gateway.js` (the standalone Gateway entry point) to:
- Read node configuration from the database (not just `config.yaml`)
- Initialize the model→node routing cache
- Start listening on `gateway_host:gateway_port`

### 5. OpenCode Configuration

Once implemented, users configure OpenCode (CLI) like this:

```json
// ~/.config/opencode/opencode.json
{
  "provider": {
    "ollama-gateway": {
      "npm": "@ai-sdk/ollama",
      "options": {
        "baseUrl": "http://localhost:4771"
      }
    }
  }
}
```

Or for the built-in Gateway API:
```json
{
  "provider": {
    "armiai-gateway": {
      "baseURL": "http://localhost:4771/v1"
    }
  }
}
```

## Implementation Steps (in order)

1. **Schema & Migration**: Add `OllamaNode` model to `prisma/schema.prisma`, run migration
2. **Node CRUD API**: Create `/api/ollama/nodes` routes (GET, POST, PUT, DELETE, test)
3. **Gateway routing logic**: Update `src/app/api/gateway/[...path]/route.ts` with model→node routing
4. **Config updates**: Add gateway port/host to config schema
5. **Gateway startup**: Update `gateway.js` to read from DB
6. **Frontend — Settings page**: Build node management UI
7. **Frontend — OllamaStatus**: Update for multi-node
8. **Frontend — Hooks**: Update `useOllamaModels` and `useOllamaHealth`
9. **Cleanup**: Remove old single-URL Ollama routes or keep as legacy fallback

## Files to Create

- `prisma/migrations/.../add_ollama_nodes/migration.sql` (auto-generated)
- `src/app/api/ollama/nodes/route.ts` — Node list + create
- `src/app/api/ollama/nodes/[id]/route.ts` — Single node CRUD
- `src/app/api/ollama/nodes/[id]/test/route.ts` — Node health check
- `src/app/api/ollama/nodes/[id]/models/route.ts` — Node model list

## Files to Modify

- `prisma/schema.prisma` — Add `OllamaNode` model
- `src/app/api/gateway/[...path]/route.ts` — Add model→node routing
- `src/app/api/ollama/models/route.ts` — Aggregate models from all nodes
- `src/app/settings/page.tsx` — Replace single URL with node management
- `src/components/OllamaStatus.tsx` — Multi-node status display
- `src/hooks/useOllamaModels.ts` — Fetch from all nodes
- `src/hooks/useOllamaHealth.ts` — Test individual/all nodes
- `src/lib/config.ts` — Add gateway port/host config
- `config.example.yaml` — Add gateway config options
- `gateway.js` — Update to read from DB

## Verification

1. **Unit**: Add a node via API, verify it's stored in DB
2. **Integration**: Start Ollama on two different ports (or machines), add both as nodes, verify gateway routes model requests to the correct node
3. **UI**: Navigate to Settings, add/edit/delete nodes, verify health checks work
4. **Gateway**: Configure OpenCode to point at the Gateway, send a chat request with a model name, verify it reaches the correct Ollama instance
5. **Fallback**: Request a model that doesn't exist on any specific node, verify it falls back to the default node
6. **Auth**: Add a node with an auth token, verify the token is forwarded in proxied requests
