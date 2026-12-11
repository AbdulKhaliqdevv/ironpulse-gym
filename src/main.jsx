import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./styles/base.css";
import "./styles/sections.css";

const root = document.getElementById("root");
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);
// the production build ships the first screen as ready-made HTML (data-prerendered): attach to it instead of re-creating it
if (root.hasAttribute("data-prerendered")) hydrateRoot(root, app);
else createRoot(root).render(app);
