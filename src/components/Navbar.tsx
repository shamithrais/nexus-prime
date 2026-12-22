import { ShoppingCart, Gamepad2, Zap } from "lucide-react"
import { motion } from "framer-motion"
import type { CartItem } from "@/lib/gameData"

type View = "home" | "store" | "gigs" | "stories" | "dashboard"

interface NavbarProps {
  view: View
  setView: (v: View) => void
  cart: CartItem[]
  onCartOpen: () => void
}

const NAV_LINKS: { label: string; view: View }[] = [
  { label: "Home", view: "home" },
  { label: "Game Store", view: "store" },
  { label: "Editing Gigs", view: "gigs" },
  { label: "Dev Stories", view: "stories" },
  { label: "Dashboard", view: "dashboard" },
]

export function Navbar({ view, setView, cart, onCartOpen }: NavbarProps) {
  const totalItems = cart.reduce((s, i) => s + i.quantity, 0)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setView("home")}
          className="flex items-center gap-2.5 shrink-0"
        >
          <div className="size-8 rounded-md flex items-center justify-center neon-border-cyan">
            <Zap className="size-4 text-neon-cyan" />
          </div>
          <span className="text-lg font-black tracking-widest text-neon-cyan uppercase hidden sm:block">
            NEXUS PRIME
          </span>
        </motion.button>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <button
              key={link.view}
              onClick={() => setView(link.view)}
              className={`relative px-4 py-2 text-sm font-medium tracking-wide rounded-md transition-all duration-200 ${
                view === link.view
                  ? "text-neon-cyan bg-neon-cyan/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/[0.05]"
              }`}
            >
              {link.label}
              {view === link.view && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-4/5 rounded-full bg-neon-cyan"
                  style={{ boxShadow: "0 0 8px oklch(0.9 0.19 196)" }}
                />
              )}
            </button>
          ))}
        </nav>

        {/* Mobile nav + cart */}
        <div className="flex items-center gap-2">
          {/* Mobile dropdown */}
          <div className="md:hidden">
            <select
              value={view}
              onChange={(e) => setView(e.target.value as View)}
              className="bg-transparent border border-white/10 text-foreground text-sm rounded-md px-2 py-1.5 outline-none"
            >
              {NAV_LINKS.map((l) => (
                <option key={l.view} value={l.view} className="bg-background">
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {/* Cart button */}
          <button
            onClick={onCartOpen}
            className="relative btn-neon-cyan rounded-lg px-3 py-2 flex items-center gap-2 text-sm font-medium"
          >
            <ShoppingCart className="size-4" />
            <span className="hidden sm:inline">Cart</span>
            {totalItems > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1.5 -right-1.5 size-5 rounded-full bg-neon-pink text-[10px] font-bold flex items-center justify-center text-white"
                style={{ boxShadow: "0 0 8px oklch(0.62 0.3 340)" }}
              >
                {totalItems}
              </motion.div>
            )}
          </button>

          <button
            onClick={() => setView("dashboard")}
            className="size-9 rounded-lg glass-panel border border-white/[0.08] flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <Gamepad2 className="size-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
