import { createRoot } from 'react-dom/client'
import { ThemeProvider } from 'next-themes'
import App from './App.tsx'
import './index.css'
import { registerSink, defaultConsoleSink } from './lib/ab-testing'

// Forward A/B exposure/conversion events to the default sink (dataLayer + dev
// console). Swap or add sinks here to route events to a real analytics backend.
registerSink(defaultConsoleSink)

createRoot(document.getElementById("root")!).render(
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
    <App />
  </ThemeProvider>
);
