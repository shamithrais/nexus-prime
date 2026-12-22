import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Gamepad2,
  LogOut,
  Download,
  CheckCircle2,
  Library,
  Terminal,
  Clock,
  Loader2,
} from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { GAMES } from "@/lib/gameData"
import { supabase } from "@/lib/supabase"
import { playDownloadProgress, playSuccessChime } from "@/lib/audioUtils"
import type { User } from "@supabase/supabase-js"

type ToastVariant = "success" | "error"

interface DashboardProps {
  isLoggedIn: boolean
  user: User | null
  onOpenAuth: () => void
  showToast: (msg: string, variant?: ToastVariant) => void
}

interface LibraryEntry {
  id: string
  status: string
  games: {
    id: string
    title: string
    price: number
    download_url: string
  } | null
}

function parseGradient(gradientStyle: string): React.CSSProperties {
  const match = gradientStyle.match(/background:\s*(.+)/)
  if (match) return { background: match[1] }
  return {}
}

function getGameMeta(gameTitle: string) {
  return GAMES.find((g) => g.title === gameTitle)
}

function DownloadButton({ downloadUrl, accentColor }: { downloadUrl: string; accentColor: string }) {
  const [state, setState] = React.useState<"idle" | "downloading" | "done">("idle")
  const [progress, setProgress] = React.useState(0)
  const [phase, setPhase] = React.useState<"Validating License Key..." | "Downloading Assets..." | "Verification Complete">(
    "Validating License Key..."
  )

  const startDownload = () => {
    if (state !== "idle") return
    setState("downloading")
    setProgress(0)
    setPhase("Validating License Key...")
    playDownloadProgress()

    const startTime = Date.now()
    const totalDuration = 3000

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const newProgress = Math.min((elapsed / totalDuration) * 100, 100)
      setProgress(newProgress)

      if (newProgress > 30 && newProgress <= 80) {
        setPhase("Downloading Assets...")
      } else if (newProgress > 80) {
        setPhase("Verification Complete")
      }

      if (newProgress >= 100) {
        clearInterval(interval)
        setState("done")
        playSuccessChime()
        setTimeout(() => {
          window.open(downloadUrl, "_blank")
        }, 300)
      }
    }, 60)
  }

  return (
    <div className="w-full">
      {state === "idle" && (
        <button
          onClick={startDownload}
          className="w-full py-2.5 rounded-lg text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 transition-all duration-200"
          style={{
            background: `${accentColor}15`,
            border: `1px solid ${accentColor}40`,
            color: accentColor,
          }}
        >
          <Download className="size-3.5" />
          Download Game
        </button>
      )}

      {state === "downloading" && (
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-muted-foreground font-medium tracking-wide uppercase flex items-center gap-1.5">
              <Loader2 className="size-3 animate-spin" />
              {phase}
            </span>
            <span className="text-[10px] font-bold" style={{ color: accentColor }}>
              {Math.floor(progress)}%
            </span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "oklch(1 0 0 / 0.06)" }}>
            <motion.div
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${accentColor}88, ${accentColor})`,
                boxShadow: `0 0 8px ${accentColor}60`,
                width: `${progress}%`,
              }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>
      )}

      {state === "done" && (
        <div
          className="w-full py-2.5 rounded-lg text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2"
          style={{
            background: "oklch(0.5 0.15 160 / 0.15)",
            border: "1px solid oklch(0.5 0.15 160 / 0.4)",
            color: "oklch(0.7 0.15 160)",
          }}
        >
          <CheckCircle2 className="size-3.5" />
          Ready to Play
        </div>
      )}
    </div>
  )
}

function LibraryCard({ entry }: { entry: LibraryEntry }) {
  const game = entry.games
  if (!game) return null

  const meta = getGameMeta(game.title)
  const isPending = entry.status === "pending_verification"
  const isApproved = entry.status === "approved" || entry.status === "activated"
  const accentColor = meta?.accentColor ?? "#00F0FF"
  const gradientStyle = meta?.gradientStyle ?? ""
  const description = meta?.description ?? ""

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`glass-panel rounded-xl overflow-hidden ${isPending ? "opacity-60" : ""}`}
      style={{ border: `1px solid ${accentColor}22` }}
    >
      <div className="h-28 relative" style={{ ...(gradientStyle ? parseGradient(gradientStyle) : {}) }}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        {/* Status badge */}
        <div className="absolute top-3 right-3">
          {isPending && (
            <motion.span
              animate={{
                opacity: [1, 0.5, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="text-[9px] font-bold tracking-widest uppercase px-2 py-1 rounded-md flex items-center gap-1"
              style={{
                background: "oklch(0.85 0.18 90 / 0.15)",
                border: "1px solid oklch(0.85 0.18 90 / 0.4)",
                color: "oklch(0.85 0.18 90)",
              }}
            >
              <Clock className="size-2.5" />
              Awaiting Bank Clearance
            </motion.span>
          )}
          {isApproved && (
            <span
              className="text-[9px] font-bold tracking-widest uppercase px-2 py-1 rounded-md flex items-center gap-1"
              style={{
                background: "oklch(0.5 0.15 160 / 0.15)",
                border: "1px solid oklch(0.5 0.15 160 / 0.4)",
                color: "oklch(0.7 0.15 160)",
              }}
            >
              <CheckCircle2 className="size-2.5" />
              Unlocked
            </span>
          )}
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <span
            className="text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded"
            style={{ background: `${accentColor}22`, color: accentColor }}
          >
            {meta?.genre ?? "Game"}
          </span>
        </div>
      </div>
      <div className="p-4">
        <p className="text-sm font-black text-foreground mb-1 leading-tight">{game.title}</p>
        {description && (
          <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{description}</p>
        )}
        {isPending && (
          <div
            className="w-full py-2.5 rounded-lg text-[10px] font-semibold tracking-widest uppercase flex items-center justify-center gap-2 text-center"
            style={{
              background: "oklch(0.85 0.18 90 / 0.08)",
              border: "1px solid oklch(0.85 0.18 90 / 0.2)",
              color: "oklch(0.7 0.12 90)",
            }}
          >
            <Clock className="size-3" />
            Processing Payment... Check back soon.
          </div>
        )}
        {isApproved && (
          <DownloadButton downloadUrl={game.download_url} accentColor={accentColor} />
        )}
      </div>
    </motion.div>
  )
}

interface ServiceOrder {
  id: string
  service_id: string
  service_title: string
  price: number
  status: string
  created_at: string
}

export function Dashboard({ isLoggedIn, user, onOpenAuth, showToast }: DashboardProps) {
  const [library, setLibrary] = React.useState<LibraryEntry[]>([])
  const [serviceOrders, setServiceOrders] = React.useState<ServiceOrder[]>([])
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    if (!isLoggedIn || !user) {
      setLibrary([])
      setServiceOrders([])
      return
    }

    const fetchLibrary = async () => {
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from("user_library")
          .select("id, status, games ( id, title, price, download_url )")
          .eq("user_id", user.id)

        if (error) {
          showToast(error.message, "error")
        } else {
          setLibrary((data as unknown as LibraryEntry[]) ?? [])
        }

        // Fetch service orders
        const { data: orders, error: ordersError } = await supabase
          .from("service_orders")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })

        if (ordersError) {
          console.error("Failed to load service orders:", ordersError)
        } else {
          setServiceOrders((orders as ServiceOrder[]) ?? [])
        }
      } catch (err) {
        showToast("Failed to load data", "error")
      } finally {
        setLoading(false)
      }
    }

    fetchLibrary()
  }, [isLoggedIn, user, showToast])

  const pendingItems = library.filter((item) => item.status === "pending_verification")
  const approvedItems = library.filter((item) => item.status === "approved" || item.status === "activated")
  const totalSpent = library.reduce((sum, item) => {
    if (item.games && item.status === "approved") {
      return sum + Number(item.games.price)
    }
    return sum
  }, 0)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setLibrary([])
    showToast("Logged out successfully.")
  }

  return (
    <div className="min-h-screen relative">
      <div className="absolute inset-0 grid-bg pointer-events-none opacity-50" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-10 flex-wrap gap-4"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Terminal className="size-5 text-neon-cyan" />
              <span className="text-xs font-bold tracking-widest uppercase text-neon-cyan">
                The Command Console
              </span>
            </div>
            <h1 className="text-4xl font-black tracking-tighter">
              <span className="text-foreground">User </span>
              <span className="text-neon-cyan">Dashboard</span>
            </h1>
          </div>

          {isLoggedIn && (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel text-sm text-muted-foreground hover:text-foreground transition-colors"
              style={{ border: "1px solid oklch(1 0 0 / 0.08)" }}
            >
              <LogOut className="size-4" />
              Log Out
            </button>
          )}
        </motion.div>

        {!isLoggedIn ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto text-center py-20"
          >
            <div
              className="size-24 rounded-3xl flex items-center justify-center mx-auto mb-6"
              style={{ background: "oklch(0.9 0.19 196 / 0.06)", border: "1px solid oklch(0.9 0.19 196 / 0.2)" }}
            >
              <Gamepad2 className="size-12 text-neon-cyan/30" />
            </div>
            <h3 className="text-xl font-black text-foreground mb-3">Access Your Library</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-8">
              Log in or create an account to view your purchased games and download access.
            </p>
            <button
              onClick={onOpenAuth}
              className="px-8 py-3 rounded-xl font-black text-sm tracking-widest uppercase"
              style={{
                background: "linear-gradient(135deg, oklch(0.9 0.19 196 / 0.25), oklch(0.62 0.3 340 / 0.25))",
                border: "1px solid oklch(0.9 0.19 196 / 0.4)",
                color: "oklch(0.9 0.19 196)",
                boxShadow: "0 0 20px oklch(0.9 0.19 196 / 0.15)",
              }}
            >
              Sign In / Create Account
            </button>
          </motion.div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="size-8 text-neon-cyan animate-spin mb-4" />
            <p className="text-sm text-muted-foreground font-medium tracking-wide">Loading your library...</p>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
              {[
                { label: "Games Owned", value: library.length.toString(), icon: Library, color: "text-neon-cyan" },
                { label: "Total Spent", value: `$${totalSpent.toFixed(2)}`, icon: CheckCircle2, color: "text-neon-pink" },
                { label: "Unlocked", value: approvedItems.length.toString(), icon: CheckCircle2, color: "text-neon-cyan" },
                { label: "Pending", value: pendingItems.length.toString(), icon: Clock, color: "text-muted-foreground" },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="glass-panel rounded-xl p-4 neon-border-cyan"
                >
                  <stat.icon className={`size-5 ${stat.color} mb-2`} />
                  <div className="text-2xl font-black text-foreground">{stat.value}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
                </motion.div>
              ))}
            </div>

            <Separator className="bg-white/[0.06] mb-8" />

            {/* Pending bucket */}
            {pendingItems.length > 0 && (
              <div className="mb-10">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Clock className="size-5" style={{ color: "oklch(0.85 0.18 90)" }} />
                    <h2 className="text-xl font-black text-foreground">Awaiting Bank Clearance</h2>
                  </div>
                  <span
                    className="text-xs font-semibold rounded-full px-3 py-1"
                    style={{
                      background: "oklch(0.85 0.18 90 / 0.1)",
                      border: "1px solid oklch(0.85 0.18 90 / 0.3)",
                      color: "oklch(0.85 0.18 90)",
                    }}
                  >
                    {pendingItems.length} pending
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  <AnimatePresence>
                    {pendingItems.map((entry, i) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <LibraryCard entry={entry} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* Approved bucket */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Library className="size-5 text-neon-cyan" />
                <h2 className="text-xl font-black text-foreground">My Unlocked Games</h2>
              </div>
              {approvedItems.length > 0 && (
                <span className="text-xs text-muted-foreground glass-panel neon-border-cyan rounded-full px-3 py-1">
                  {approvedItems.length} title{approvedItems.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>

            {library.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-20"
              >
                <div
                  className="size-24 rounded-3xl flex items-center justify-center mx-auto mb-6"
                  style={{ background: "oklch(0.9 0.19 196 / 0.06)", border: "1px solid oklch(0.9 0.19 196 / 0.2)" }}
                >
                  <Gamepad2 className="size-12 text-neon-cyan/30" />
                </div>
                <h3 className="text-xl font-black text-foreground mb-3">No Games Yet</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  Head to the Game Store, add titles to your cart, and complete checkout to populate your library.
                </p>
              </motion.div>
            ) : approvedItems.length === 0 && pendingItems.length > 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-12"
              >
                <div
                  className="size-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: "oklch(0.85 0.18 90 / 0.08)", border: "1px solid oklch(0.85 0.18 90 / 0.2)" }}
                >
                  <Clock className="size-8" style={{ color: "oklch(0.7 0.12 90)" }} />
                </div>
                <h3 className="text-lg font-black text-foreground mb-2">All Purchases Pending</h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  Your UTR submissions are being verified. Unlocked games will appear here once approved.
                </p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                <AnimatePresence>
                  {approvedItems.map((entry, i) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <LibraryCard entry={entry} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* My Commissions Section */}
            {serviceOrders.length > 0 && (
              <div className="mt-16 pt-16 border-t border-white/10">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="size-5 text-neon-pink" />
                    <h2 className="text-xl font-black text-foreground">My Commissions</h2>
                  </div>
                  <span className="text-xs text-muted-foreground glass-panel rounded-full px-3 py-1"
                    style={{ border: "1px solid oklch(0.62 0.3 340 / 0.3)" }}
                  >
                    {serviceOrders.length} active
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <AnimatePresence>
                    {serviceOrders.map((order, i) => (
                      <motion.div
                        key={order.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="glass-panel rounded-xl p-5 border"
                        style={{
                          background: "oklch(0.12 0.008 264 / 0.6)",
                          border: "1px solid oklch(0.62 0.3 340 / 0.3)",
                        }}
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-sm font-bold text-foreground mb-1">
                              {order.service_title}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              {new Date(order.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <span
                            className="text-xs font-bold px-2 py-1 rounded-full"
                            style={{
                              background: "oklch(0.62 0.3 340 / 0.15)",
                              color: "var(--neon-pink)",
                              border: "1px solid oklch(0.62 0.3 340 / 0.3)",
                            }}
                          >
                            {order.status === "awaiting_footage"
                              ? "Awaiting Footage"
                              : order.status === "in_progress"
                              ? "In Progress"
                              : "Completed"}
                          </span>
                        </div>

                        <div className="pt-4 border-t border-white/10">
                          <p className="text-sm font-bold text-foreground">
                            ₹{order.price}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}
