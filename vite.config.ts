import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  base: "./",
  server: { host: true, port: 5173, allowedHosts: [".app.github.dev"] },
  plugins: [react(), tailwindcss(), tsconfigPaths(), viteSingleFile()],
});
