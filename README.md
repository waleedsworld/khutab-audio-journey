<div align="center">

# 🕌 Khutab Audio Journey

### Pick a theme, press a button, and let a thoughtful, narrated Islamic sermon come to life — read it *and* hear it.

<p>
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="shadcn/ui" src="https://img.shields.io/badge/shadcn%2Fui-Radix-000000?logo=radixui&logoColor=white" />
  <img alt="TanStack Query" src="https://img.shields.io/badge/TanStack_Query-5-FF4154?logo=reactquery&logoColor=white" />
  <img alt="License" src="https://img.shields.io/badge/license-Personal_%26_Educational-2E7D32" />
</p>

<img src="assets/demo.gif" alt="Generating and listening to a khutba" width="90%" onerror="this.onerror=null;this.src='docs/media/hero-light.png'" />

<sub>▶️ Drop a screen recording at <code>assets/demo.gif</code> to replace this preview.</sub>

</div>

---

**Khutab Audio Journey** is a warm, fast web app for generating short Islamic sermons (_khutab_) on demand. Choose a topic that speaks to you — patience, gratitude, community, everyday guidance — and the app fetches a freshly written khutba together with high-quality narrated audio. It is built for people who want to learn, reflect, and listen, whether they have five minutes on a commute or a quiet evening at home.

<p align="center">
  <img src="docs/media/hero-light.png" alt="Khutab Audio Journey home page (light)" width="100%" />
</p>

---

## ✨ Features

- **One-tap sermon generation** — pick from six curated themes (Fundamentals, Specific Topics, Spiritual Motivation, Practical Guidance, Community, Reflection) and generate instantly.
- **Listen along** — every sermon comes with narrated audio and a built-in player, so you can read the text and hear it too.
- **Adjustable playback speed** — cycle the narration through 0.75×, 1×, 1.25×, 1.5×, and 2× right from the player to suit your pace.
- **Save your favourites** — bookmark any sermon and revisit it later from a dedicated **Saved Sermons** page; your collection is kept on your device.
- **Light & dark mode** — a calm green-and-gold palette by day, an easy-on-the-eyes deep green by night. Your choice is remembered.
- **Fully responsive** — a proper mobile menu, fluid layouts, and touch-friendly controls from phone to desktop.
- **Resilient by design** — network-aware retries, offline detection, graceful fallbacks to sample sermons, and clear, friendly error messages when the server is having a moment.
- **Smooth section navigation** — header links glide you to Features, Categories, and How-it-Works instead of dead-ending.
- **Built-in API status page** — a `/api-test` route to poke the sermon backend directly when you are debugging.
- **SEO-ready** — per-page titles and social meta via `react-helmet-async`.

<p align="center">
  <img src="docs/media/hero-dark.png" alt="Khutab Audio Journey in dark mode" width="49%" />
  <img src="docs/media/mobile-home.png" alt="Khutab Audio Journey on mobile" width="24%" />
</p>

<p align="center">
  <img src="docs/media/categories.png" alt="Sermon categories" width="100%" />
</p>

---

## 🧰 Tech stack

| Layer        | Choice |
|--------------|--------|
| Build & dev  | [Vite](https://vitejs.dev/) + [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| Styling      | [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) (Radix primitives) |
| Data & state | [TanStack Query](https://tanstack.com/query) |
| Routing      | [react-router-dom](https://reactrouter.com/) |
| Theming      | [next-themes](https://github.com/pacocoursey/next-themes) |
| Feedback     | [sonner](https://sonner.emilkowal.ski/) toasts |
| Head / SEO   | [react-helmet-async](https://github.com/staylor/react-helmet-async) |

The sermon text and audio come from a hosted generation API (`https://islamicaudio.techrealm.online`).

---

## 🚀 Getting started

You only need **Node.js 18+** and **npm**. If you do not have Node yet, the easiest route is [nvm](https://github.com/nvm-sh/nvm#installing-and-updating):

```sh
# install and use Node 20 via nvm (optional but recommended)
nvm install 20
nvm use 20
```

Then, from a terminal:

```sh
# 1. Clone the repository
git clone https://github.com/waleedsworld/khutab-audio-journey.git

# 2. Hop into the project
cd khutab-audio-journey

# 3. Install the dependencies
npm install

# 4. Start the dev server (hot-reload + instant preview)
npm run dev
```

Vite prints a local URL (usually `http://localhost:8080`). Open it in your browser and press **Generate New Sermon** to begin. 🕌

### Building for production

```sh
npm run build     # outputs a static bundle to dist/
npm run preview   # serves the built bundle locally to sanity-check it
```

The `dist/` folder is a plain static site — deploy it anywhere that serves static files (Netlify, Vercel, Cloudflare Pages, GitHub Pages, an S3 bucket…).

### Handy scripts

| Command             | What it does                              |
|---------------------|-------------------------------------------|
| `npm run dev`       | Start the Vite dev server with hot reload |
| `npm run build`     | Produce a production bundle in `dist/`    |
| `npm run build:dev` | Build in development mode (unminified)    |
| `npm run preview`   | Preview the built bundle locally          |
| `npm run lint`      | Lint the codebase with ESLint             |

---

## 🕹️ Usage

1. **Land on the home page** and browse the six sermon categories.
2. **Pick a theme** or hit **Generate New Sermon** to get one on demand.
3. **Read** the generated khutba on the sermon page and **press play** to hear the narration.
4. **Toggle light/dark** from the header any time — your choice sticks.
5. **Debugging the backend?** Visit `/api-test` to send requests to the sermon API and inspect the raw responses.

If the network drops or the API stalls, the app detects it, retries where it makes sense, and falls back to a small set of built-in sample sermons so the experience never dead-ends.

---

## 🗂️ Architecture

The app is a single-page React application. Routing is handled client-side, data fetching flows through TanStack Query, and all sermon I/O is funneled through one typed API client.

```
src/
├── components/          # Header, CategoryCard, SermonPlayer, ThemeToggle, GenerateKhutabModal, MetaHelmet…
│   └── ui/              # shadcn/ui primitives (Radix-based)
├── hooks/               # useSermon (generation + network state), use-toast, use-mobile
├── lib/                 # api.ts (typed sermon API client + fallbacks), utils
├── pages/               # Index, SermonPage, ApiTestPage, NotFound
├── App.tsx              # routes + providers (Query, Tooltip, Helmet, Toasters)
└── main.tsx             # app entry + ThemeProvider
```

**Routes**

| Path        | Page          | Purpose                                        |
|-------------|---------------|------------------------------------------------|
| `/`         | `Index`       | Landing page: hero, categories, how-it-works   |
| `/sermon`   | `SermonPage`  | Generated khutba text + audio player           |
| `/api-test` | `ApiTestPage` | Direct backend probe for debugging             |
| `*`         | `NotFound`    | Friendly 404                                   |

**Data flow**

```
Category / "Generate" click
        │
        ▼
   useSermon hook  ──►  lib/api.ts  ──►  islamicaudio.techrealm.online
        │                    │
        │                    └─ offline/error? → retry, then sample-sermon fallback
        ▼
  SermonPage (text) + SermonPlayer (narrated audio)
```

---

## 🌍 Live demo

Live demo — **deploying soon**.

---

## 🤝 Contributing

Issues and pull requests are welcome. Keep changes focused, run `npm run build` and `npm run lint` before opening a PR, and try to leave the code a little tidier than you found it. May your commits be ever green. 🌿

---

## 📜 License

Released for personal and educational use. The sermon content is generated by a third-party API; please use it respectfully and in good faith.
