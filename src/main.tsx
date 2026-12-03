import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/space-grotesk";
import "./index.css";
import App from "./App.tsx";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  // framer-motion's <MotionConfig reducedMotion> lives in App's MotionProvider, which sets it from
  // the user's Motion mode ("user" for system, "never" for on, "always" for off).
  <StrictMode>
    <App />
  </StrictMode>,
);
