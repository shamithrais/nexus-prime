import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Mail, Loader2, CheckCircle2, Info } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { playTransmissionBeep, playSuccessChime } from "@/lib/audioUtils"

interface AuthModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  showToast: (msg: string, variant?: "success" | "error") => void
}

export function AuthModal({ open, onClose, onSuccess, showToast }: AuthModalProps) {
  const [email, setEmail] = React.useState("")
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    if (!open) {
      setEmail("")
    }
  }, [open])

  const handleEmailLogin = async () => {
    if (!email.trim()) {
      showToast("Please enter your email address", "error")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      showToast("Please enter a valid email address", "error")
      return
    }

    setLoading(true)
    playTransmissionBeep()

    try {
      const { error: signInError } = await supabase.auth.signInAnonymously()

      if (signInError) {
        const { data: { user: existingUser } } = await supabase.auth.getUser()
        if (!existingUser) {
          showToast("Failed to create session. Please try again.", "error")
          setLoading(false)
          return
        }
      }

      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const { error: profileError } = await supabase
          .from("profiles")
          .upsert([
            {
              id: user.id,
              email: email.trim().toLowerCase(),
              updated_at: new Date().toISOString(),
            },
          ], { onConflict: "id" })

        if (profileError) {
          console.error("Profile update error:", profileError)
        }

        playSuccessChime()
        showToast("Login successful!")
        onSuccess()
        onClose()
      }
    } catch (err) {
      console.error("Email login error:", err)
      showToast("Login failed. Please try again.", "error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)" }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: 40 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="glass-panel rounded-2xl w-full max-w-lg overflow-hidden relative"
            style={{ border: "1px solid oklch(0.9 0.19 196 / 0.3)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              disabled={loading}
              className="absolute top-4 right-4 z-10 size-10 rounded-full flex items-center justify-center transition-all duration-200"
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,0,100,0.3)"
                ;(e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,0,100,0.5)"
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.1)"
                ;(e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.2)"
              }}
              aria-label="Close modal"
            >
              <XIcon />
            </button>

            {/* Header */}
            <div className="p-8 pb-0 text-center">
              <div
                className="size-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{
                  background: "oklch(0.9 0.19 196 / 0.1)",
                  border: "1px solid oklch(0.9 0.19 196 / 0.3)",
                }}
              >
                <Mail className="size-7 text-neon-cyan" />
              </div>
              <h2 className="text-2xl font-black text-foreground mb-1">Sign In</h2>
              <p className="text-xs text-muted-foreground">Enter your email to access your account</p>
            </div>

            {/* Email Form */}
            <div className="px-8 pb-6 pt-6">
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && email.trim() && !loading) {
                    handleEmailLogin()
                  }
                }}
                placeholder="your@email.com"
                disabled={loading}
                autoFocus
                className="w-full rounded-lg px-4 py-3 text-sm outline-none transition-all mb-4"
                style={{
                  background: "oklch(1 0 0 / 0.04)",
                  border: email.trim()
                    ? "1px solid oklch(0.9 0.19 196 / 0.4)"
                    : "1px solid oklch(0.9 0.19 196 / 0.2)",
                  color: "var(--foreground)",
                }}
              />

              <button
                onClick={handleEmailLogin}
                disabled={loading || !email.trim()}
                className="w-full py-3.5 rounded-xl font-black text-sm tracking-widest uppercase flex items-center justify-center gap-2 transition-all duration-200"
                style={
                  loading || !email.trim()
                    ? {
                        background: "oklch(1 0 0 / 0.06)",
                        border: "1px solid oklch(1 0 0 / 0.08)",
                        color: "oklch(0.55 0.02 220)",
                        cursor: loading ? "wait" : "not-allowed",
                      }
                    : {
                        background: "linear-gradient(135deg, oklch(0.9 0.19 196 / 0.25), oklch(0.9 0.19 196 / 0.1))",
                        border: "1px solid oklch(0.9 0.19 196 / 0.4)",
                        color: "oklch(0.9 0.19 196)",
                        boxShadow: "0 0 20px oklch(0.9 0.19 196 / 0.15)",
                      }
                }
              >
                {loading ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
                {loading ? "Signing in..." : "Continue"}
              </button>

              <div
                className="mt-4 rounded-lg p-3 flex items-start gap-2"
                style={{
                  background: "oklch(0.5 0.18 196 / 0.06)",
                  border: "1px solid oklch(0.5 0.18 196 / 0.2)",
                }}
              >
                <Info className="size-3.5 mt-0.5 shrink-0" style={{ color: "oklch(0.7 0.18 196)" }} />
                <p className="text-[10px] leading-relaxed" style={{ color: "oklch(0.6 0.12 196)" }}>
                  Enter your email to sign in instantly. Your email will be stored for order tracking and game library access.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function XIcon() {
  return (
    <svg className="size-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18" /><path d="m6 6 12 12" />
    </svg>
  )
}
