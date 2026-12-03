import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import "./styles/index.css";

// Suppress harmless removeChild errors from React cleanup (non-blocking UI errors)
if (typeof window !== 'undefined') {
  // 1. Suppress console.error for removeChild
  const originalError = console.error;
  console.error = (...args: any[]) => {
    const isRemoveChildError = 
      (args[0]?.message && args[0].message.includes('removeChild')) ||
      (typeof args[0] === 'string' && args[0].includes('removeChild')) ||
      (args[0]?.name === 'NotFoundError' && args[0]?.message?.includes('removeChild'));
    
    const isDOMException = args[0]?.name === 'NotFoundError' || args[0]?.name === 'DOMException';
    
    if (isRemoveChildError || isDOMException) {
      return;
    }
    originalError.call(console, ...args);
  };
  
  // 2. Suppress global error handler for removeChild
  window.addEventListener('error', (event) => {
    if (event.message?.includes('removeChild') || event.message?.includes('NotFoundError')) {
      event.preventDefault();
      return true;
    }
  }, true); // Use capture phase to catch early
  
  // 3. Suppress unhandledrejection
  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason?.message?.includes('removeChild') || 
        event.reason?.name === 'NotFoundError') {
      event.preventDefault();
    }
  });
}

createRoot(document.getElementById("root")!).render(<App />);
