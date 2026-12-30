import { defineConfig } from "vite";
import { resolve } from "path";
import workspaceShell from "./scripts/workspace_shell.mjs";

const page = (name) => resolve(__dirname, `src/pages/${name}.html`);

export default defineConfig({
  root: "src",
  publicDir: "../public",
  plugins: [workspaceShell({ templateDir: resolve(__dirname, "src/workspace") })],
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, "src/index.html"),
        work: page("work"),
        about: page("about"),
        resume: page("resume"),
        contact: page("contact"),
        closet: page("closet"),
      },
    },
  },
  server: {
    open: true,
  },
});
