import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ClerkProvider } from "@clerk/clerk-react";
import App from "./App";
import "./index.css";

// ✅ Validate at boot — fail fast with a readable message instead of a
//    cryptic Clerk internal error when the env var is missing or empty.
const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string;

if (!publishableKey) {
  throw new Error(
    "[main.tsx] VITE_CLERK_PUBLISHABLE_KEY is not set.\n" +
    "Add it to your .env file: VITE_CLERK_PUBLISHABLE_KEY=pk_..."
  );
}

// ✅ Resolve the root element safely — avoids a silent crash from the !
//    assertion when the DOM element is genuinely missing.
const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error(
    "[main.tsx] Could not find <div id=\"root\"> in index.html.\n" +
    "Ensure your HTML template contains a root mount point."
  );
}

// ✅ Base-path-aware sign-out redirect — works whether the app is
//    served from "/" or a sub-path like "/admin".
const base = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const afterSignOutUrl = `${base}/login`;

createRoot(rootElement).render(
  <StrictMode>
    <ClerkProvider
      publishableKey={publishableKey}
      afterSignOutUrl={afterSignOutUrl}
    >
      <App />
    </ClerkProvider>
  </StrictMode>
);
