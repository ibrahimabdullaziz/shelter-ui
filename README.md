# Shelter UI

Shelter is a React and TypeScript web app for discovering stays, managing bookings, saving favorites, and hosting listings.

## Requirements

- Node.js and npm
- A running Shelter API service

## Getting started

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create a `.env` file in the project root and set the API base URL:

   ```dotenv
   VITE_API_URL=http://localhost:3000
   ```

   Set this to the base URL of your API server. The API contract is documented in [`docs/openapi.yaml`](./docs/openapi.yaml).

3. Start the development server:

   ```bash
   npm run dev
   ```

   Vite prints the local URL in the terminal, usually `http://localhost:5173`.

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run Oxlint |
| `npm test` | Run the Vitest test suite |

## Main features

- Browse and filter stay listings, then view listing details and photos.
- Create bookings and view booking status updates.
- Manage host listings and respond to booking requests.
- Save favorite stays.
- Review a stay after a completed booking.
- Register, sign in, verify email, and reset a password.

## Tech stack

- React, TypeScript, and Vite
- Tailwind CSS v4 (design tokens in `src/styles/tokens.css`)
- React Router
- TanStack Query
- Zustand
- React Hook Form and Zod
- Motion (`motion/react`) for transitions and springs
- lucide-react icons

