import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  define: {
    __API_BASE_URL__: JSON.stringify(
      loadEnv(mode, process.cwd(), "").VITE_API_BASE_URL ||
        "http://localhost:4000/api/v1",
    ),
  },
  server: {
    port: 5173,
    host: true,
  },
}));
