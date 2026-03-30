# prewritting-tool

A prewriting tool for generating novel openings through a guided multi-step flow.

## Overview

This project is a small workspace with:

- a frontend app for the writing flow UI
- an API server for generation requests
- shared workspace packages under `lib/`

The current flow is organized around:

1. `Mood Board`
2. `How It Starts`
3. `Weigh Your Keywords`
4. result review / tuning

## Project Structure

```text
novel-generator/
├─ artifacts/
│  ├─ api-server/         # backend
│  └─ novel-generator/    # frontend
├─ lib/                   # shared workspace packages
├─ package.json
├─ pnpm-workspace.yaml
└─ tsconfig.json
```

## Requirements

- Node.js 18+
- pnpm

## Install

```bash
pnpm install
```

## Run Locally

Frontend:

```bash
cd artifacts/novel-generator
npm run dev
```

Backend:

```bash
cd artifacts/api-server
npm run dev
```

If PowerShell blocks `npm.ps1`, run:

```powershell
cmd /c npm run dev
```

## Build

From the workspace root:

```bash
pnpm run build
```

Or per app:

Frontend:

```bash
cd artifacts/novel-generator
npm run build
```

Backend:

```bash
cd artifacts/api-server
npm run build
```

## Notes

- The frontend is built with Vite + React.
- The backend is an Express-based API server.
- UI assets used in the story flow live under `artifacts/novel-generator/public/images`.

## Repository

GitHub: <https://github.com/marine492/prewritting-tool>
