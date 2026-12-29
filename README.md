# Daily Do

A playful, fully offline to-do list built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **shadcn/ui** structure, and **Electron**.

## Features
- Very easy to use
- Add, complete, and delete tasks
- Priorities (Low / Medium / High) shown as colour-coded tags
- Due dates with smart badges (overdue, due today, due tomorrow)
- Inline editing (double-click a task or use the pencil button)
- Drag-and-drop reordering (or focus the handle and press ↑ / ↓)
- Live search across tasks
- Scratchpad for quick notes, saved automatically
- Undo for deletes, edits, reorders, and "Clear done" (toast button or Ctrl+Z)
- Keyboard shortcuts: `N` new task, `/` search, `Esc` cancel/clear
- All / Active / Done filters with counts
- Progress bar and celebration when everything is done
- Animated circular light/dark theme toggle (`AnimatedThemeToggler`) powered by View Transitions + Framer Motion
- Confetti when you tick a task off

Tasks and notes stay on this device in `localStorage`.

## Offline by design

- Self-hosted fonts (Fraunces and Space Grotesk) are bundled in `public/fonts`
- Icons use `lucide-react`
- Next.js builds to a static export (`out/`) served locally inside Electron via a custom `app://` protocol

## Develop

```powershell
npm install            # installs dependencies
npm run dev            # run Next.js dev server at http://localhost:3000
npm run typecheck      # run TypeScript type checking
npm run build          # build static export to out/
npm run electron:start # build and launch Electron desktop app
npm run package        # rebuild dist\Daily Do-win32-x64
```

## Project layout

```
app/            Next.js App Router layout, page, and global styles
components/     Feature components (composer, toolbar, list, scratchpad, toast)
components/ui/  shadcn/ui primitives (AnimatedThemeToggler)
lib/            Shared utilities (cn helper) and todo helpers/types
public/         Self-hosted fonts and app icons
main.js         Electron desktop shell serving the static export
assets/         Desktop app icon source (icon.ico)
dist/           Packaged Windows build
```
