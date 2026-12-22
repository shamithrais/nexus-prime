import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle, XCircle } from "lucide-react"
import { Navbar } from "@/components/Navbar"
import { HomePage } from "@/components/HomePage"
import { GameStore } from "@/components/GameStore"
import { EditingGigs } from "@/components/EditingGigs"
import { Dashboard } from "@/components/Dashboard"
import { CartDrawer } from "@/components/CartDrawer"
import { GamerProfileForm } from "@/components/GamerProfileForm"
import { UpiModal } from "@/components/UpiModal"
import { GameStories } from "@/components/GameStories"
import type { CartItem } from "@/lib/gameData"
import { supabase } from "@/lib/supabase"
import type { User } from "@supabase/supabase-js"

type View = "home" | "store" | "gigs" | "stories" | "dashboard"
type ToastVariant = "success" | "error"

function Toast({ message, variant, onDismiss }: { message: string; variant: ToastVariant; onDismiss: () => void }) {
  React.useEffect(() => {
    const t = setTimeout(onDismiss, 4000)
    return () => clearTimeout(t)
  }, [onDismiss])

  const isError = variant === "error"

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-xl text-sm font-semibold pointer-events-none"
      style={{
        background: "oklch(0.12 0.008 264)",
        border: isError ? "1px solid oklch(0.577 0.245 27.325 / 0.6)" : "1px solid oklch(0.9 0.19 196 / 0.4)",
        boxShadow: isError
          ? "0 0 24px oklch(0.577 0.245 27.325 / 0.25), 0 8px 32px rgba(0,0,0,0.4)"
          : "0 0 24px oklch(0.9 0.19 196 / 0.25), 0 8px 32px rgba(0,0,0,0.4)",
        color: isError ? "oklch(0.9 0.15 25)" : "oklch(0.95 0.01 220)",
        backdropFilter: "blur(12px)",
        whiteSpace: "nowrap",
      }}
    >
      {isError ? (
        <XCircle className="size-4 flex-shrink-0" style={{ color: "oklch(0.577 0.245 27.325)" }} />
      ) : (
        <CheckCircle className="size-4 flex-shrink-0" style={{ color: "var(--neon-cyan)" }} />
      )}
      {message}
    </motion.div>
  )
}

const PAGE_VARIANTS = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
}

export function App() {
  const [view, setView] = React.useState<View>("home")
  const [cart, setCart] = React.useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = React.useState(false)
  const [authModalOpen, setAuthModalOpen] = React.useState(false)
  const [upiModalOpen, setUpiModalOpen] = React.useState(false)
  const [user, setUser] = React.useState<User | null>(null)
  const [hasProfile, setHasProfile] = React.useState(false)
  const [authLoading, setAuthLoading] = React.useState(true)
  const [toast, setToast] = React.useState<string | null>(null)
  const [toastVariant, setToastVariant] = React.useState<ToastVariant>("success")
  const toastKey = React.useRef(0)

  const isLoggedIn = user !== null && hasProfile

  const showToast = React.useCallback((msg: string, variant: ToastVariant = "success") => {
    toastKey.current += 1
    setToastVariant(variant)
    setToast(msg)
  }, [])

  React.useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", session.user.id)
          .maybeSingle()
        setHasProfile(!!profile)
      }
      setAuthLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (!session?.user) setHasProfile(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleAddToCart = React.useCallback((item: CartItem) => {
    setCart((prev) => {
      if (prev.some((i) => i.id === item.id)) return prev
      return [...prev, item]
    })
  }, [])

  const handleRemoveFromCart = React.useCallback((id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const handleCheckout = React.useCallback(() => {
    if (!user) {
      setAuthModalOpen(true)
      showToast("Please create a profile to purchase games.", "error")
      return
    }
    if (!hasProfile) {
      setAuthModalOpen(true)
      showToast("Please complete your profile first.", "error")
      return
    }
    setUpiModalOpen(true)
  }, [user, hasProfile, showToast])

  const handleUpiSuccess = React.useCallback(async () => {
    setCart([])
    setView("dashboard")
  }, [])

  const handleSetView = React.useCallback((v: View) => {
    setView(v)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [])

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-neon-cyan text-sm font-bold tracking-widest uppercase animate-pulse">
          Initializing NEXUS PRIME...
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar
        view={view}
        setView={handleSetView}
        cart={cart}
        onCartOpen={() => setCartOpen(true)}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          variants={PAGE_VARIANTS}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.22 }}
        >
          {view === "home" && <HomePage setView={handleSetView} />}
          {view === "store" && (
            <GameStore
              cart={cart}
              onAddToCart={handleAddToCart}
              onShowToast={showToast}
            />
          )}
          {view === "gigs" && (
            <EditingGigs
              cart={cart}
              onAddToCart={handleAddToCart}
              onShowToast={showToast}
            />
          )}
          {view === "stories" && (
            <GameStories />
          )}
          {view === "dashboard" && (
            <Dashboard
              isLoggedIn={isLoggedIn}
              user={user}
              onOpenAuth={() => setAuthModalOpen(true)}
              showToast={showToast}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onRemove={handleRemoveFromCart}
        onCheckout={handleCheckout}
      />

      <GamerProfileForm
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={async () => {
          const { data: { user } } = await supabase.auth.getUser()
          setUser(user)
          setHasProfile(true)
        }}
        onNavigate={handleSetView}
        showToast={showToast}
      />

      <UpiModal
        open={upiModalOpen}
        onClose={() => setUpiModalOpen(false)}
        cart={cart}
        onSuccess={handleUpiSuccess}
        showToast={showToast}
      />

      <AnimatePresence>
        {toast && (
          <Toast
            key={toastKey.current}
            message={toast}
            variant={toastVariant}
            onDismiss={() => setToast(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
