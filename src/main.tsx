import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"
import { PaymentSuccess } from "@/components/PaymentSuccess.tsx"
import { ThemeProvider } from "@/components/theme-provider.tsx"

const isPaymentSuccess = window.location.pathname === "/payment-success"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="nexus-prime-theme">
      {isPaymentSuccess ? <PaymentSuccess /> : <App />}
    </ThemeProvider>
  </StrictMode>
)
