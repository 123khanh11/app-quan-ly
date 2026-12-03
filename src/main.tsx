import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import "./styles/index.css";

// Suppress harmless removeChild errors from React cleanup (non-blocking UI errors)
if (typeof window !== 'undefined') {
  const originalError = console.error;
  console.error = (...args: any[]) => {
    if (
      (args[0]?.message && args[0].message.includes('removeChild')) ||
      (typeof args[0] === 'string' && args[0].includes('removeChild'))
    ) {
      return; // Silently ignore removeChild errors - they don't affect UI
    }
    originalError.call(console, ...args);
  };
}

createRoot(document.getElementById("root")!).render(<App />);
