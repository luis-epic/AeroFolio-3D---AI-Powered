# AeroFolio 3D — Spatial AI Engineering Portfolio

Interactive 3D spatial web portfolio for **Luis Martínez**, crafted in a **Cyber-Renaissance** obsidian, ice-cyan, amethyst, and antique-gold aesthetic. Built with **React 18**, **TypeScript**, **Three.js / React Three Fiber**, **Tailwind CSS v4**, and **Google Gemini** (`@google/genai`) with server-side conversational AI and neural voice narration.

---

## Core Features

- **Navigable 3D Cyber-Renaissance Studio**: Real-time WebGL environment featuring a GLB wooden library, custom HD gallery artworks, bespoke Laptop & iPhone OLED screens, floating hologram video presentation, selective HDR bloom, and adaptive DPR performance scaling.
- **Interactive 3D NotebookLM Library**: Five hardcover collector's volumes shelved directly inside the 3D library that pull out on hover, open with a hinged cover on click, and launch a dual-page immersive reader with chapter navigation and neural voice narration.
- **Voice-Enabled Gemini AI Guide**: Formal, non-technical conversational assistant grounded in Luis's projects and NotebookLM knowledge archive, backed by resilient Gemini chat (`/api/chat`) and neural WAV voice synthesis (`/api/tts`) with Web Audio unlock and LRU caching.
- **Guided Camera Tour & Quick View Mode**: Seamless toggle between full 3D exploration (with automated multi-stop camera tour) and a lightweight **Quick View** (`?view=lite`) video-backed experience for low-power devices or fast scanning.
- **Trilingual Experience (EN / ES / ZH)**: Full localization across UI copy, 3D station titles, knowledge vault chapters, AI prompts, and neural voice direction, synced automatically with `<html lang>`.
- **Responsive Mobile & Desktop UX**: Mobile bottom-sheet panels, safe-area inset handling, `prefers-reduced-motion` support, and accessible keyboard navigation (`Escape`, `Space`).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript 5, Vite 8, Tailwind CSS v4, Lucide Icons |
| **3D / WebGL** | Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, Draco WASM + Meshopt |
| **AI & Voice** | Google Gemini SDK (`@google/genai`) — server-side chat (`gemini-4-hydrogen` + `gemini-3.1-flash-lite` fallback) & neural TTS (`gemini-3.8-flash-lite-tts` + `gemini-3.8-flash-tts` fallback) |
| **Backend & Runtimes** | Express 5 (`server.ts`, Node 22 / `tsx`) & Vercel Web-Standard Serverless Functions (`api/`) sharing the same domain services |
| **Quality & Linting** | TypeScript strict mode (`tsc --noEmit`), ESLint 10 (`react-hooks`, `jsx-a11y`, `@typescript-eslint`) |

---

## Architecture & SOLID Principles

The codebase follows a layered, modular architecture aligned with **SOLID** and production web fundamentals:

- **Single Responsibility (SRP)**
  - Backend logic is split into focused modules under `server/`: configuration (`config.ts`), SDK lifecycle (`ai/geminiClient.ts`), retry/backoff resilience (`ai/resilience.ts`), prompt & turn normalization (`ai/promptBuilder.ts`), rate limiting (`infra/rateLimiter.ts`), bounded LRU caching (`infra/lruCache.ts`), and domain services (`services/chatService.ts`, `services/ttsService.ts`).
  - Frontend root orchestration delegates audio lifecycle (`useHeroAudio`), guided 3D camera tour (`useCameraTour`), and lazy GitHub telemetry (`useGitHubProfile`) to dedicated custom hooks.
- **Open / Closed (OCP)**
  - Model catalogs, voice profiles, localized server copy, and project briefs are centralized in `server/config.ts` and `src/config/`, allowing new languages or fallback models to be added without rewriting route handlers or UI components.
- **Liskov Substitution (LSP)**
  - Both the Express server (`server.ts`) and Vercel serverless endpoints (`api/chat.ts`, `api/tts.ts`) act as thin interchangeable transport adapters over the exact same `ChatService` and `TtsService` contracts.
- **Interface Segregation (ISP)**
  - Canonical domain types live in `src/types/index.ts`, with segregated controller contracts (`AudioController`, `TourController`, `LibraryController`) replacing flat prop drilling between `App` and `Overlay`.
- **Dependency Inversion (DIP)**
  - `ChatService` and `TtsService` depend on abstract contracts (`GeminiClientProvider`, `RateLimiter`, `KeyValueCache`) wired at the composition root (`server/container.ts`) rather than instantiating low-level SDK or storage details directly.
- **Security & Performance Fundamentals**
  - `GEMINI_API_KEY` stays strictly server-side (never exposed via `VITE_*` client env vars), protected by per-IP rate limiting, strict payload validation, and security headers (`X-Content-Type-Options`, `Referrer-Policy`).
  - WebGL components code-split via `React.lazy`, pre-warm Draco WASM workers, avoid allocations inside `useFrame`, and dispose procedural GPU geometries, materials, and textures on unmount.

---

## Project Structure

```text
aerofolio-3d/
├── server.ts                         # Express entry point (dev Vite middleware + production static server)
├── server/                           # Modular backend architecture (SRP + DIP)
│   ├── config.ts                     # Model IDs, voice styles, rate limits, localized responses
│   ├── container.ts                  # Composition root wiring shared ChatService & TtsService
│   ├── ai/
│   │   ├── geminiClient.ts           # Singleton GoogleGenAI factories (v1 & v1beta)
│   │   ├── promptBuilder.ts          # System instructions, turn normalization, speech sanitizer
│   │   └── resilience.ts             # Transient error classifier & exponential retry with jitter
│   ├── infra/
│   │   ├── lruCache.ts               # Generic bounded LRU cache for synthesized WAV audio
│   │   └── rateLimiter.ts            # Per-IP sliding-window rate limiter with stale pruning
│   └── services/
│       ├── chatService.ts            # Grounded AI chat orchestration & model fallback
│       └── ttsService.ts             # Neural TTS orchestration, caching & audio extraction
├── api/                              # Thin Vercel serverless adapters delegating to server/container.ts
│   ├── chat.ts
│   └── tts.ts
├── src/                              # Frontend application source
│   ├── main.tsx                      # React DOM bootstrap
│   ├── App.tsx                       # Top-level composition root
│   ├── index.css                     # Tailwind CSS v4 styles & transitions
│   ├── types/
│   │   └── index.ts                  # Canonical domain types & segregated controller contracts
│   ├── config/
│   │   ├── constants.ts              # 3D camera presets, hero media paths, featured projects
│   │   └── translations.ts           # EN / ES / ZH dictionary
│   ├── data/
│   │   └── knowledgeVault.ts         # Curated NotebookLM books & offline fallback search
│   ├── contexts/
│   │   └── LanguageContext.tsx       # Active language state & <html lang> sync
│   ├── hooks/
│   │   ├── useCameraTour.ts          # Guided 3D camera tour state & keyboard controls
│   │   ├── useGitHubProfile.ts       # Lazy GitHub profile loader with abort/cancel cleanup
│   │   ├── useHeroAudio.ts           # Hero volume persistence & first-gesture autoplay unlock
│   │   ├── useMediaQuery.ts
│   │   └── usePrefersReducedMotion.ts
│   ├── services/
│   │   ├── geminiService.ts          # Client API gateway for /api/chat and /api/tts
│   │   └── githubService.ts          # GitHub REST client with honest error states
│   ├── utils/
│   │   ├── assetPreloader.ts         # Early Draco, GLB, and hero video preloading
│   │   ├── cameraTourStore.ts        # Tour stops & camera pose interpolation types
│   │   ├── heroPlayer.ts             # Shared video element lifecycle & volume curve
│   │   ├── preDracoDecompressor.ts   # Isolated GLTF/Draco/Meshopt loader pipeline
│   │   ├── roomLayoutStore.ts        # 3D studio spatial layout coordinates
│   │   └── soundEngine.ts            # Web Audio SFX synthesizer & neural speech playback
│   ├── assets/
│   │   └── images/                   # Bespoke Cyber-Renaissance gallery & device screen artworks
│   └── components/
│       ├── scene/                    # Three.js / React Three Fiber 3D scene modules
│       │   ├── Scene.tsx             # Canvas, PerformanceMonitor, HDR Bloom & WebGL recovery
│       │   ├── Experience.tsx        # CameraControls, lighting rig & station orchestration
│       │   ├── StudioEnvironment.tsx # Architectural backdrop, lighting & ambient dust
│       │   ├── GlbRoomElements.tsx   # GLB library, custom screen UV mapping & gallery frames
│       │   ├── InteractiveNotebookBooks.tsx # 5 shelved interactive 3D hardcover books
│       │   ├── CyberLibrary.tsx      # Procedural fallback 3D library
│       │   ├── HoloVideo.tsx         # Holographic 3D hero video speaker
│       │   ├── SceneElements.tsx     # Interactive 3D stations (AI Prism, Desk props)
│       │   ├── SectionTitle3D.tsx    # Minimalist obsidian gallery 3D station plaques
│       │   └── FloatingDust.tsx      # Ambient GPU particle field
│       ├── overlay/                  # 2D HUD, navigation & interactive modals
│       │   ├── Overlay.tsx           # Modal stage, book reader & HUD layout composition
│       │   ├── Hero.tsx              # Title, value proposition & audio controls
│       │   ├── Navigation.tsx        # Bottom section dock
│       │   ├── TopControls.tsx       # Language, 3D/Quick View & Tour toggles
│       │   ├── CameraTourBar.tsx     # Guided tour playback bar
│       │   ├── AboutChatPanel.tsx    # Responsive AI voice chat & NotebookLM toggle
│       │   ├── InteractiveBookReader.tsx # Dual-page book reader with TTS narration
│       │   ├── LibraryModal.tsx      # Searchable knowledge vault catalog
│       │   ├── Projects.tsx          # Interactive project showcase
│       │   ├── ContactPanel.tsx      # Direct contact & live GitHub stats
│       │   ├── ContactLinks.tsx
│       │   └── StatsWidget.tsx
│       └── common/                   # Shared resilient UI primitives
│           ├── ErrorBoundary.tsx     # WebGL crash fallback to video mode
│           ├── HeroVideo.tsx         # 2D / Quick View video stage
│           └── Loader.tsx            # Progressive asset loading screen
├── public/                           # Static GLB models, Draco WASM, hero videos & SEO files
├── index.html                        # SEO, OpenGraph, JSON-LD & module entry (/src/main.tsx)
├── vite.config.ts                    # Vite build & manual chunk splitting
├── vercel.json                       # Serverless rewrites & production security headers
└── .env.example                      # Server-side environment variable template
```

---

## Local Development

### Prerequisites

- **Node.js 20+** (Node 22 recommended for native TypeScript execution)
- `npm`

### Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and add your server-side Gemini API key:
   ```bash
   cp .env.example .env
   ```
   ```env
   GEMINI_API_KEY=your_google_gemini_api_key_here
   PORT=3000
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000). Express serves both the Vite frontend and the `/api/chat` + `/api/tts` endpoints on port `3000`.

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Express + Vite dev middleware on port `3000` (`tsx server.ts`) |
| `npm run lint` | Run strict TypeScript type-check (`tsc --noEmit`) and ESLint |
| `npm run build` | Run full lint + production Vite bundle (`dist/`) |
| `npm run start` | Start production Express server serving `dist/` and `/api/*` (`node server.ts`) |

---

## Deployment

### Full-Stack Node.js / Cloud Run
1. Set `GEMINI_API_KEY` and `NODE_ENV=production` in your runtime environment.
2. Build the client bundle with `npm run build`.
3. Start the server with `npm run start` (listens on `PORT`, defaulting to `3000`).

### Vercel
1. Connect the repository to Vercel (`vercel.json` is preconfigured for Vite + `/api/*` serverless functions + security headers).
2. Add `GEMINI_API_KEY` (without `VITE_` prefix) in **Project Settings → Environment Variables**.
3. Deploy — both `/api/chat` and `/api/tts` automatically execute the shared `server/services/` logic.

---

## License

MIT License.
