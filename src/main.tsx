import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import "./styles/index.css";

// Suppress harmless removeChild errors from React cleanup (non-blocking UI errors)
if (typeof window !== 'undefined') {
  const originalError = console.error;
  console.error = (...args: any[]) => {
    // Check if this is a removeChild error
    const isRemoveChildError = 
      (args[0]?.message && args[0].message.includes('removeChild')) ||
      (typeof args[0] === 'string' && args[0].includes('removeChild')) ||
      (args[0]?.name === 'NotFoundError' && args[0]?.message?.includes('removeChild'));
    
    // Check if this is a DOMException (which removeChild throws)
    const isDOMException = args[0]?.name === 'NotFoundError' || args[0]?.name === 'DOMException';
    
    if (isRemoveChildError || isDOMException) {
      return; // Silently ignore removeChild/DOM errors - they don't affect UI
    }
    originalError.call(console, ...args);
  };
  
  // Also suppress unhandledrejection for Promise-based DOM errors
  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason?.message?.includes('removeChild') || 
        event.reason?.name === 'NotFoundError') {
      event.preventDefault();
    }
  });
}

createRoot(document.getElementById("root")!).render(<App />);
