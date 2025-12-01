# Copilot Instructions for AI Agents

## Project Overview
This is a React + Vite frontend project using Tailwind CSS for styling and Radix UI for components. The codebase is organized for modularity and scalability, with clear separation between UI components, pages, hooks, and utility functions.

## Key Architecture & Patterns
- **Entry Point:** `src/main.jsx` bootstraps the app, rendering `App.jsx`.
- **Routing:** Uses `react-router-dom` for client-side routing. Route components are in `src/pages/` and `src/assets/composant/`.
- **Component Structure:**
  - Shared UI components in `src/components/ui/` (Radix UI wrappers, custom UI elements).
  - Business logic and forms in `src/components/` and `src/assets/composant/`.
  - Vendor-specific features in `src/components/vendor/` and `src/pages/vendor/`.
- **State & Data:**
  - Form handling via `react-hook-form` and validation with `zod`.
  - API calls use `axios` with config in `src/utils/axiosConfig.js`.
  - Async data management via `@tanstack/react-query`.
- **Styling:**
  - Tailwind CSS with custom theme in `tailwind.config.cjs`.
  - Animations via `tailwindcss-animate`.
  - Color and layout variables use CSS custom properties (see config).
- **Authentication:**
  - Google OAuth via `@react-oauth/google`.
  - JWT handling with `jwt-decode`.
  - Auth-related flows in `src/assets/composant/` (e.g., `Login.jsx`, `Signup.jsx`, `Profile.jsx`).

## Developer Workflows
- **Start Dev Server:** `npm run dev` (Vite, HMR enabled)
- **Build for Production:** `npm run build`
- **Preview Build:** `npm run preview`
- **Lint:** `npm run lint` (see `eslint.config.js` for rules)
- **Tailwind:** Custom theme and utility classes; see config for conventions.

## Conventions & Best Practices
- **File Naming:** Use PascalCase for components, camelCase for hooks and utilities.
- **Imports:** Use path aliases (`@` for `src/`, `@assets` for `assets/`) as defined in `vite.config.js`.
- **Component Props:** Prefer destructuring and explicit prop types (with JSDoc or TypeScript if present).
- **State Management:** Use React hooks and context; avoid global state libraries unless necessary.
- **Testing:** No explicit test setup found; add tests in `src/__tests__/` if needed.
- **Error Handling:** Centralize API error handling in `axiosConfig.js` and use toast notifications for user feedback.

## Integration Points
- **External APIs:** All API requests should use the configured `axios` instance.
- **Third-Party UI:** Radix UI components are wrapped and customized in `src/components/ui/`.
- **OAuth:** Google login integrated via `@react-oauth/google`.

## Examples
- **Add a new page:** Create a file in `src/pages/`, add a route in the main router.
- **Add a new UI component:** Place in `src/components/ui/`, follow existing Radix wrapper patterns.
- **API call:** Use `import axios from '@/utils/axiosConfig'` and handle errors with toast.

## References
- `README.md`: Basic project info
- `vite.config.js`: Path aliases, dev server config
- `tailwind.config.cjs`: Theme and utility setup
- `eslint.config.js`: Linting rules
- `src/utils/axiosConfig.js`: API config

---
_If any section is unclear or missing, please provide feedback for further refinement._
