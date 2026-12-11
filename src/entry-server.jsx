import { renderToString } from "react-dom/server";
import App from "./App";

/* Used only at build time (scripts/prerender.mjs): returns the HTML of the first screen. */
export const render = () => renderToString(<App />);
