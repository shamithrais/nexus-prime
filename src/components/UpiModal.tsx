import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, CreditCard, ShieldCheck, ExternalLink, Zap, Loader2 } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { supabase } from "@/lib/supabase"
import type { CartItem } from "@/lib/gameData"

const RAZORPAY_BASE_URL = "https://rzp.io/rzp/G4OEozQa"
const PENDING_CART_KEY = "nexus_pending_cart"

interface UpiModalProps {
  open: boolean
  onClose: () => void
  cart: CartItem[]
  onSuccess?: () => Promise<void>
  showToast: (msg: string, variant?: "success" | "error") => void
}

type Phase = "checkout" | "awaiting"

export function UpiModal({ open, onClose, cart, showToast }: UpiModalProps) {
  const [phase, setPhase] = React.useState<Phase>("checkout")
  const [userPhone, setUserPhone] = React.useState("")

  const total = cart.reduce((s, i) => s + (i.isFree ? 0 : i.price * i.quantity), 0)

  React.useEffect(() => {
    if (open) {
      setPhase("checkout")
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user?.id) {
          supabase
            .from("profiles")
            .select("phone")
            .eq("id", user.id)
            .maybeSingle()
            .then(({ data }) => setUserPhone((data as any)?.phone ?? ""))
        }
      })
    }
  }, [open])

  const handlePayNow = React.useCallback(async () => {
    if (total <= 0) {
      showToast("Your cart is empty.", "error")
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      showToast("Session expired. Please log in again.", "error")
      return
    }

    // Save pending cart to localStorage for the redirect page
    const pendingData = {
      cart,
      userId: user.id,
      userEmail: user.email,
      userPhone,
      total,
      createdAt: Date.now(),
    }
    localStorage.setItem(PENDING_CART_KEY, JSON.stringify(pendingData))

    // Build redirect URL dynamically using current origin
    const callbackUrl = encodeURIComponent(`${window.location.origin}/payment-success`)
    const finalUrl = `${RAZORPAY_BASE_URL}?callback_url=${callbackUrl}`

    window.open(finalUrl, "_blank", "noopener,noreferrer")
    setPhase("awaiting")
  }, [cart, total, userPhone, showToast])

  if (!open) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        style={{ background: "rgba(0,0,0,0.9)", backdropFilter: "blur(14px)" }}
        onClick={() => { if (phase === "checkout") onClose() }}
      >
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0, y: 40 }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          className="w-full max-w-lg rounded-2xl overflow-hidden relative"
          style={{
            background: "oklch(0.08 0.012 264 / 0.97)",
            border: "1px solid oklch(0.9 0.19 196 / 0.35)",
            boxShadow: "0 0 0 1px oklch(0.9 0.19 196 / 0.1), 0 0 50px oklch(0.9 0.19 196 / 0.15), 0 0 100px oklch(0.9 0.19 196 / 0.08), 0 32px 80px rgba(0,0,0,0.7)",
            backdropFilter: "blur(24px)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <AnimatePresence mode="wait">
            {phase === "checkout" ? (
              <CheckoutView
                key="checkout"
                cart={cart}
                total={total}
                onClose={onClose}
                onPayNow={handlePayNow}
              />
            ) : (
              <AwaitingView key="awaiting" total={total} />
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

function CheckoutView({ cart, total, onClose, onPayNow }: {
  cart: CartItem[]
  total: number
  onClose: () => void
  onPayNow: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ duration: 0.2 }}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 size-9 rounded-full flex items-center justify-center transition-all duration-200"
        style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }}
        onMouseEnter={(e) => {
          const el = e.currentTarget as HTMLButtonElement
          el.style.background = "rgba(255,0,100,0.25)"
          el.style.borderColor = "rgba(255,0,100,0.5)"
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget as HTMLButtonElement
          el.style.background = "rgba(255,255,255,0.07)"
          el.style.borderColor = "rgba(255,255,255,0.12)"
        }}
        aria-label="Close"
      >
        <X className="size-4 text-white/70" />
      </button>

      <div className="p-6 pb-5">
        <div className="flex items-center gap-3 mb-5">
          <div
            className="size-12 rounded-xl flex items-center justify-center"
            style={{
              background: "oklch(0.9 0.19 196 / 0.08)",
              border: "1px solid oklch(0.9 0.19 196 / 0.3)",
              boxShadow: "0 0 20px oklch(0.9 0.19 196 / 0.15)",
            }}
          >
            <CreditCard className="size-6" style={{ color: "oklch(0.9 0.19 196)" }} />
          </div>
          <div>
            <h2 className="text-lg font-black tracking-tight text-white">SECURE CHECKOUT</h2>
            <p className="text-xs font-medium tracking-widest uppercase" style={{ color: "oklch(0.9 0.19 196 / 0.6)" }}>
              Nexus Prime Payment Gateway
            </p>
          </div>
        </div>
        <Separator style={{ background: "oklch(1 0 0 / 0.06)" }} />
      </div>

      <div className="px-6 pb-5">
        <div className="space-y-2 max-h-44 overflow-y-auto mb-4 pr-1">
          {cart.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between text-sm rounded-lg px-3 py-2.5"
              style={{
                background: `${item.accentColor || "#00e5ff"}08`,
                border: `1px solid ${item.accentColor || "#00e5ff"}20`,
              }}
            >
              <span className="font-semibold text-white/80 truncate">{item.title}</span>
              <span className="font-black shrink-0 ml-3 text-xs" style={{ color: item.accentColor || "oklch(0.9 0.19 196)" }}>
                {item.isFree ? "FREE" : `₹${item.price.toFixed(0)}`}
              </span>
            </div>
          ))}
        </div>

        <div
          className="flex justify-between items-center font-black text-base px-1 pt-3"
          style={{ borderTop: "1px solid oklch(1 0 0 / 0.07)" }}
        >
          <span className="text-white/50 text-sm tracking-widest uppercase font-bold">Total Due</span>
          <span style={{ color: "oklch(0.9 0.19 196)", textShadow: "0 0 16px oklch(0.9 0.19 196 / 0.6)" }}>
            ₹{total.toFixed(0)}
          </span>
        </div>
      </div>

      <Separator style={{ background: "oklch(1 0 0 / 0.06)" }} />

      <div className="p-6">
        <div
          className="rounded-xl p-5"
          style={{
            background: "oklch(0.9 0.19 196 / 0.04)",
            border: "1px solid oklch(0.9 0.19 196 / 0.18)",
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="size-4 text-emerald-400" />
            <span className="text-xs text-white/40 font-semibold tracking-wide">
              Secured by Razorpay · 256-bit encryption
            </span>
          </div>

          <button
            onClick={onPayNow}
            disabled={total <= 0}
            className="w-full py-4 rounded-xl font-black text-sm tracking-widest uppercase flex items-center justify-center gap-2.5 transition-all duration-300"
            style={
              total > 0
                ? {
                    background: "linear-gradient(135deg, oklch(0.85 0.19 196 / 0.2), oklch(0.62 0.3 340 / 0.2))",
                    border: "1px solid oklch(0.9 0.19 196 / 0.5)",
                    color: "oklch(0.9 0.19 196)",
                    boxShadow: "0 0 30px oklch(0.9 0.19 196 / 0.25), inset 0 1px 0 oklch(1 0 0 / 0.1)",
                    cursor: "pointer",
                  }
                : {
                    background: "oklch(1 0 0 / 0.04)",
                    border: "1px solid oklch(1 0 0 / 0.06)",
                    color: "oklch(0.4 0.01 264)",
                    cursor: "not-allowed",
                  }
            }
            onMouseEnter={(e) => {
              if (total <= 0) return
              const el = e.currentTarget
              el.style.boxShadow = "0 0 40px oklch(0.9 0.19 196 / 0.4), inset 0 1px 0 oklch(1 0 0 / 0.15)"
              el.style.borderColor = "oklch(0.9 0.19 196 / 0.7)"
            }}
            onMouseLeave={(e) => {
              if (total <= 0) return
              const el = e.currentTarget
              el.style.boxShadow = "0 0 30px oklch(0.9 0.19 196 / 0.25), inset 0 1px 0 oklch(1 0 0 / 0.1)"
              el.style.borderColor = "oklch(0.9 0.19 196 / 0.5)"
            }}
          >
            <Zap className="size-4" />
            Pay ₹{total.toFixed(0)} with Razorpay
            <ExternalLink className="size-3.5 opacity-60" />
          </button>

          <p className="text-center text-[10px] text-white/25 mt-3 tracking-wide leading-relaxed">
            Opens Razorpay in a new tab. After payment, you will be redirected back automatically.
          </p>
        </div>
      </div>
    </motion.div>
  )
}

function AwaitingView({ total }: { total: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col items-center justify-center p-10 text-center"
      style={{ minHeight: "400px" }}
    >
      <div
        className="size-20 rounded-2xl flex items-center justify-center mb-7"
        style={{
          background: "oklch(0.9 0.19 196 / 0.06)",
          border: "1px solid oklch(0.9 0.19 196 / 0.3)",
          boxShadow: "0 0 40px oklch(0.9 0.19 196 / 0.2)",
        }}
      >
        <Loader2 className="size-9 animate-spin" style={{ color: "oklch(0.9 0.19 196)" }} />
      </div>

      <motion.div
        animate={{ opacity: [1, 0.4, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="text-[10px] font-bold tracking-[0.3em] uppercase mb-3"
        style={{ color: "oklch(0.9 0.19 196 / 0.7)" }}
      >
        ◈ Awaiting Confirmation from Razorpay ◈
      </motion.div>

      <h3 className="text-xl font-black text-white mb-3 tracking-tight">Complete Your Payment</h3>

      <p className="text-sm text-white/40 max-w-xs leading-relaxed mb-6">
        Finish paying ₹{total.toFixed(0)} in the Razorpay tab. Once successful, Razorpay will redirect you back to unlock your games.
      </p>

      <div
        className="w-full max-w-xs rounded-xl p-4 text-left"
        style={{
          background: "oklch(0.9 0.19 196 / 0.04)",
          border: "1px solid oklch(0.9 0.19 196 / 0.15)",
        }}
      >
        <p className="text-[10px] font-bold tracking-widest uppercase text-white/30 mb-2">Payment Flow</p>
        <ol className="space-y-1.5">
          {[
            "Complete payment in the Razorpay tab",
            "Razorpay redirects you to confirmation",
            "Your library unlocks instantly on redirect",
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-white/40">
              <span
                className="shrink-0 size-4 rounded-full flex items-center justify-center text-[9px] font-black mt-px"
                style={{ background: "oklch(0.9 0.19 196 / 0.12)", color: "oklch(0.9 0.19 196 / 0.6)" }}
              >
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </motion.div>
  )
}
