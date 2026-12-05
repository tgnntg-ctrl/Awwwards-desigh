import { defineConfig } from "vite";

// relative paths so dist/ works on any host (Vercel, Netlify, claude.ai artifact)
export default defineConfig({ base: "./" });
