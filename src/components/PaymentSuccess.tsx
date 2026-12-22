import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle2, XCircle, Loader2, Zap, ArrowLeft, ShieldCheck, Clock } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { playSuccessChime } from "@/lib/audioUtils"
import type { CartItem } from "@/lib/gameData"

const PENDING_CART_KEY = "nexus_pending_cart"

type Phase = "loading" | "success" | "error" | "no_payment"

interface PaymentData {
  razorpay_payment_id: string | null
  razorpay_order_id: string | null
  razorpay_signature: string | null
  razorpay_payment_link_status: string | null
}

function CyberpunkBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0" style={{ background: "oklch(0.05 0.012 264)" }} />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(oklch(0.9 0.19 196 / 0.04) 1px, transparent 1px), linear-gradient(90deg, oklch(0.9 0.19 196 / 0.04) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full opacity-10"
        style={{ background: "radial-gradient(circle, oklch(0.9 0.19 196 / 0.3) 0%, transparent 70%)" }}
      />
    </div>
  )
}

export function PaymentSuccess() {
  const [phase, setPhase] = React.useState<Phase>("loading")
  const [errorMsg, setErrorMsg] = React.useState("")
  const [unlockedCount, setUnlockedCount] = React.useState(0)
  const [paymentInfo, setPaymentInfo] = React.useState<{
    amount: number
    paymentId: string
    time: Date
  } | null>(null)

  React.useEffect(() => {
    processPayment()
  }, [])

  async function processPayment() {
    const params = new URLSearchParams(window.location.search)
    const paymentData: PaymentData = {
      razorpay_payment_id: params.get("razorpay_payment_id"),
      razorpay_order_id: params.get("razorpay_order_id"),
      razorpay_signature: params.get("razorpay_signature"),
      razorpay_payment_link_status: params.get("razorpay_payment_link_status"),
    }

    // Razorpay sends `paid` status on successful payment
    const isPaid = paymentData.razorpay_payment_link_status === "paid" || paymentData.razorpay_payment_id

    if (!isPaid) {
      setPhase("no_payment")
      return
    }

    // Get pending cart from localStorage
    const rawCart = localStorage.getItem(PENDING_CART_KEY)
    if (!rawCart) {
      setErrorMsg("No pending order found. Your payment was received — please contact support if games don't appear.")
      setPhase("error")
      return
    }

    let pendingCart: {
      cart: CartItem[]
      userId: string
      userEmail: string
      userPhone: string
      total: number
      createdAt: number
    }

    try {
      pendingCart = JSON.parse(rawCart)
    } catch {
      setErrorMsg("Failed to read order data.")
      setPhase("error")
      return
    }

    const { cart, userId, userEmail, userPhone, total } = pendingCart

    // Verify user session
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || user.id !== userId) {
      setErrorMsg("Session mismatch. Please log in and check your dashboard.")
      setPhase("error")
      return
    }

    try {
      const paymentTime = new Date()

      // Save payment record with full details
      const { error: paymentError } = await supabase.from("payments").insert([{
        user_id: userId,
        razorpay_payment_id: paymentData.razorpay_payment_id,
        razorpay_order_id: paymentData.razorpay_order_id,
        razorpay_signature: paymentData.razorpay_signature,
        amount: total,
        currency: "INR",
        status: "completed",
        cart_items: cart,
        user_email: userEmail,
        user_phone: userPhone,
        created_at: paymentTime.toISOString(),
      }])

      if (paymentError) throw paymentError

      // Unlock games in user_library
      const gamesInCart = cart.filter((item) => item.type !== "service")
      if (gamesInCart.length > 0) {
        for (const item of gamesInCart) {
          const { error } = await supabase.from("user_library").upsert([{
            user_id: userId,
            game_id: item.id,
            status: "activated",
          }], { onConflict: "user_id,game_id" })
          if (error) throw error
        }
      }

      // Create service orders for services in cart
      const servicesInCart = cart.filter((item) => item.type === "service")
      if (servicesInCart.length > 0) {
        for (const item of servicesInCart) {
          const { error } = await supabase.from("service_orders").insert([{
            user_id: userId,
            service_id: item.id,
            service_title: item.title,
            price: item.price,
            status: "paid",
          }])
          if (error) throw error
        }
      }

      // Clear pending cart
      localStorage.removeItem(PENDING_CART_KEY)

      setUnlockedCount(gamesInCart.length)
      setPaymentInfo({
        amount: total,
        paymentId: paymentData.razorpay_payment_id || "N/A",
        time: paymentTime,
      })
      playSuccessChime()
      setPhase("success")
    } catch (err: any) {
      setErrorMsg(err.message || "Database error occurred.")
      setPhase("error")
    }
  }

  function goToDashboard() {
    window.location.href = window.location.origin
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      <CyberpunkBackground />

      <AnimatePresence mode="wait">
        {phase === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative z-10 flex flex-col items-center gap-6 text-center"
          >
            <div
              className="size-24 rounded-2xl flex items-center justify-center"
              style={{
                background: "oklch(0.9 0.19 196 / 0.06)",
                border: "1px solid oklch(0.9 0.19 196 / 0.3)",
                boxShadow: "0 0 40px oklch(0.9 0.19 196 / 0.2)",
              }}
            >
              <Loader2 className="size-10 animate-spin" style={{ color: "oklch(0.9 0.19 196)" }} />
            </div>
            <div>
              <motion.div
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-[10px] font-bold tracking-[0.3em] uppercase mb-2"
                style={{ color: "oklch(0.9 0.19 196 / 0.6)" }}
              >
                ◈ Processing Payment ◈
              </motion.div>
              <h1 className="text-2xl font-black text-white mb-1">Verifying Transaction</h1>
              <p className="text-sm text-white/40">Unlocking your Nexus Prime library...</p>
            </div>
          </motion.div>
        )}

        {phase === "success" && paymentInfo && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="relative z-10 w-full max-w-md"
          >
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                background: "oklch(0.08 0.012 264 / 0.97)",
                border: "1px solid oklch(0.9 0.19 196 / 0.35)",
                boxShadow: "0 0 0 1px oklch(0.9 0.19 196 / 0.1), 0 0 60px oklch(0.9 0.19 196 / 0.2), 0 0 120px oklch(0.9 0.19 196 / 0.1), 0 40px 100px rgba(0,0,0,0.8)",
                backdropFilter: "blur(24px)",
              }}
            >
              <div className="p-8 text-center">
                {/* Nexus logo line */}
                <div className="flex items-center justify-center gap-2 mb-8">
                  <div className="h-px flex-1" style={{ background: "oklch(0.9 0.19 196 / 0.2)" }} />
                  <span className="text-[10px] font-bold tracking-[0.3em] uppercase" style={{ color: "oklch(0.9 0.19 196 / 0.5)" }}>
                    Nexus Prime
                  </span>
                  <div className="h-px flex-1" style={{ background: "oklch(0.9 0.19 196 / 0.2)" }} />
                </div>

                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 280, damping: 18, delay: 0.15 }}
                  className="size-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
                  style={{
                    background: "oklch(0.5 0.15 160 / 0.12)",
                    border: "1px solid oklch(0.5 0.15 160 / 0.5)",
                    boxShadow: "0 0 50px oklch(0.5 0.15 160 / 0.35), inset 0 1px 0 oklch(0.7 0.15 160 / 0.15)",
                  }}
                >
                  <CheckCircle2 className="size-10" style={{ color: "oklch(0.7 0.15 160)" }} />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                >
                  <div
                    className="text-[9px] font-bold tracking-[0.35em] uppercase mb-3"
                    style={{ color: "oklch(0.7 0.15 160 / 0.7)" }}
                  >
                    Payment Confirmed
                  </div>
                  <h2 className="text-3xl font-black text-white mb-3 tracking-tight">
                    Library Unlocked
                  </h2>
                  <p className="text-sm text-white/40 leading-relaxed mb-6">
                    {unlockedCount > 0
                      ? `${unlockedCount} game${unlockedCount !== 1 ? "s have" : " has"} been added to your library.`
                      : "Your purchase has been confirmed."}
                  </p>
                </motion.div>

                {/* Payment Details Card */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                  className="rounded-xl p-4 mb-6 text-left"
                  style={{
                    background: "oklch(0.9 0.19 196 / 0.04)",
                    border: "1px solid oklch(0.9 0.19 196 / 0.15)",
                  }}
                >
                  <div className="text-[10px] font-bold tracking-widest uppercase text-white/30 mb-3">Payment Receipt</div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-white/40">Amount Paid</span>
                      <span className="font-bold" style={{ color: "oklch(0.9 0.19 196)" }}>₹{paymentInfo.amount.toFixed(0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/40">Payment ID</span>
                      <span className="font-mono text-white/60 text-[11px] truncate max-w-[180px]">{paymentInfo.paymentId}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/40">Date & Time</span>
                      <span className="flex items-center gap-1.5 text-white/60">
                        <Clock className="size-3" />
                        {paymentInfo.time.toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                  className="space-y-3"
                >
                  <div
                    className="rounded-xl p-3 flex items-center gap-3"
                    style={{
                      background: "oklch(0.5 0.15 160 / 0.06)",
                      border: "1px solid oklch(0.5 0.15 160 / 0.2)",
                    }}
                  >
                    <ShieldCheck className="size-4 shrink-0" style={{ color: "oklch(0.7 0.15 160)" }} />
                    <span className="text-xs text-white/40 text-left">
                      Games are ready to download from your dashboard.
                    </span>
                  </div>

                  <button
                    onClick={goToDashboard}
                    className="w-full py-4 rounded-xl font-black text-sm tracking-widest uppercase flex items-center justify-center gap-2.5 transition-all duration-300"
                    style={{
                      background: "linear-gradient(135deg, oklch(0.85 0.19 196 / 0.2), oklch(0.62 0.3 340 / 0.2))",
                      border: "1px solid oklch(0.9 0.19 196 / 0.5)",
                      color: "oklch(0.9 0.19 196)",
                      boxShadow: "0 0 30px oklch(0.9 0.19 196 / 0.25), inset 0 1px 0 oklch(1 0 0 / 0.1)",
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget
                      el.style.boxShadow = "0 0 50px oklch(0.9 0.19 196 / 0.4), inset 0 1px 0 oklch(1 0 0 / 0.15)"
                      el.style.borderColor = "oklch(0.9 0.19 196 / 0.7)"
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget
                      el.style.boxShadow = "0 0 30px oklch(0.9 0.19 196 / 0.25), inset 0 1px 0 oklch(1 0 0 / 0.1)"
                      el.style.borderColor = "oklch(0.9 0.19 196 / 0.5)"
                    }}
                  >
                    <Zap className="size-4" />
                    Go to Dashboard
                    <ArrowLeft className="size-4 rotate-180" />
                  </button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}

        {phase === "error" && (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 w-full max-w-md"
          >
            <div
              className="rounded-2xl p-8 text-center"
              style={{
                background: "oklch(0.08 0.012 264 / 0.97)",
                border: "1px solid oklch(0.577 0.245 27.325 / 0.4)",
                boxShadow: "0 0 50px oklch(0.577 0.245 27.325 / 0.15), 0 40px 100px rgba(0,0,0,0.8)",
                backdropFilter: "blur(24px)",
              }}
            >
              <div
                className="size-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
                style={{
                  background: "oklch(0.577 0.245 27.325 / 0.1)",
                  border: "1px solid oklch(0.577 0.245 27.325 / 0.4)",
                }}
              >
                <XCircle className="size-8" style={{ color: "oklch(0.7 0.2 25)" }} />
              </div>
              <div className="text-[9px] font-bold tracking-[0.3em] uppercase mb-2" style={{ color: "oklch(0.7 0.2 25 / 0.7)" }}>
                Activation Error
              </div>
              <h2 className="text-xl font-black text-white mb-2">Something went wrong</h2>
              <p className="text-sm text-white/40 mb-6 leading-relaxed">
                Your payment was received, but we couldn't activate your library.
                {errorMsg ? ` ${errorMsg}` : ""} Please contact support if games don't appear.
              </p>
              <button
                onClick={goToDashboard}
                className="w-full py-3.5 rounded-xl font-black text-sm tracking-widest uppercase flex items-center justify-center gap-2 transition-all"
                style={{
                  background: "oklch(1 0 0 / 0.04)",
                  border: "1px solid oklch(1 0 0 / 0.1)",
                  color: "oklch(0.7 0.01 264)",
                }}
              >
                <ArrowLeft className="size-4" />
                Return to Nexus Prime
              </button>
            </div>
          </motion.div>
        )}

        {phase === "no_payment" && (
          <motion.div
            key="no_payment"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 w-full max-w-md text-center"
          >
            <div
              className="rounded-2xl p-8"
              style={{
                background: "oklch(0.08 0.012 264 / 0.97)",
                border: "1px solid oklch(0.9 0.19 196 / 0.15)",
                backdropFilter: "blur(24px)",
              }}
            >
              <h2 className="text-xl font-black text-white mb-3">No payment detected</h2>
              <p className="text-sm text-white/40 mb-6">This page is only accessible after completing a Razorpay payment.</p>
              <button
                onClick={goToDashboard}
                className="w-full py-3.5 rounded-xl font-black text-sm tracking-widest uppercase flex items-center justify-center gap-2"
                style={{
                  background: "oklch(0.9 0.19 196 / 0.08)",
                  border: "1px solid oklch(0.9 0.19 196 / 0.2)",
                  color: "oklch(0.9 0.19 196 / 0.7)",
                }}
              >
                <ArrowLeft className="size-4" />
                Return to Nexus Prime
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
