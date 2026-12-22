import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Star, ShoppingCart, Monitor, Cpu, HardDrive, Layers, Clock, Loader2 } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { supabase } from "@/lib/supabase"
import type { CartItem } from "@/lib/gameData"

interface GameStoreProps {
  cart: CartItem[]
  onAddToCart: (item: CartItem) => void
  onShowToast: (msg: string) => void
}

interface DbGame {
  id: string
  title: string
  description: string
  price: number
  is_coming_soon: boolean
  image_keyword: string
  category: string
  cpu: string
  gpu: string
  ram: string
  storage: string
}

const CATEGORY_PALETTE: Record<string, { accent: string; gradient: string }> = {
  Action:         { accent: "#FF4444", gradient: "background: linear-gradient(135deg, #1a0000 0%, #330000 50%, #cc0000 100%)" },
  Adventure:      { accent: "#44CCFF", gradient: "background: linear-gradient(135deg, #001a33 0%, #004080 40%, #00aaff 70%, #88ddff 100%)" },
  Horror:         { accent: "#00CC44", gradient: "background: linear-gradient(135deg, #000a00 0%, #001400 50%, #004400 80%, #00cc22 100%)" },
  "Party / Royale": { accent: "#FFDD00", gradient: "background: linear-gradient(135deg, #1a1400 0%, #332800 50%, #ccaa00 100%)" },
  Racing:         { accent: "#00F0FF", gradient: "background: linear-gradient(135deg, #001a2e 0%, #003366 40%, #00c8ff 100%)" },
  "Rogue-lite":   { accent: "#FF6600", gradient: "background: linear-gradient(135deg, #1a0800 0%, #4a1500 50%, #ff6600 100%)" },
  "RPG / Survival": { accent: "#CC44FF", gradient: "background: linear-gradient(135deg, #0a0015 0%, #220033 50%, #8800cc 80%, #ff44cc 100%)" },
  Sandbox:        { accent: "#FF8800", gradient: "background: linear-gradient(135deg, #1a0a00 0%, #3a1a00 50%, #cc5500 100%)" },
  Simulation:     { accent: "#FFAA22", gradient: "background: linear-gradient(135deg, #0d0a00 0%, #332200 50%, #cc8800 100%)" },
  Strategy:       { accent: "#AA00FF", gradient: "background: linear-gradient(135deg, #0a0a0a 0%, #1a0a2e 50%, #6600cc 100%)" },
}

const DEFAULT_PALETTE = { accent: "#00F0FF", gradient: "background: linear-gradient(135deg, #050510 0%, #0a0a30 50%, #1a1a60 100%)" }

function getPalette(category: string) {
  return CATEGORY_PALETTE[category] ?? DEFAULT_PALETTE
}

function parseGradient(gradientStyle: string): React.CSSProperties {
  const match = gradientStyle.match(/background:\s*(.+)/)
  if (match) return { background: match[1] }
  return {}
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`size-3.5 ${
            i < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/40"
          }`}
        />
      ))}
      <span className="text-xs text-muted-foreground ml-1">{rating.toFixed(1)}</span>
    </div>
  )
}

function CardSkeleton() {
  return (
    <div className="glass-panel rounded-2xl overflow-hidden animate-pulse">
      <div className="h-40 bg-white/[0.04]" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-white/[0.06] rounded w-3/4" />
        <div className="h-3 bg-white/[0.04] rounded w-full" />
        <div className="h-3 bg-white/[0.04] rounded w-2/3" />
      </div>
    </div>
  )
}

function GameCard({ game, onClick }: { game: DbGame; onClick: () => void }) {
  const { accent, gradient } = getPalette(game.category)
  const isFree = game.price === 0 && !game.is_coming_soon

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03, y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onClick={onClick}
      className="relative glass-panel rounded-2xl overflow-hidden cursor-pointer group"
      style={{
        border: `1px solid ${accent}22`,
        boxShadow: `0 0 0px ${accent}00`,
        transition: "box-shadow 0.3s ease, border-color 0.3s ease",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLDivElement
        el.style.boxShadow = `0 0 30px ${accent}40, 0 12px 40px rgba(0,0,0,0.5)`
        el.style.borderColor = `${accent}66`
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLDivElement
        el.style.boxShadow = `0 0 0px ${accent}00`
        el.style.borderColor = `${accent}22`
      }}
    >
      {/* Game art area */}
      <div className="relative h-40 overflow-hidden" style={parseGradient(gradient)}>
        <div className="absolute inset-0 opacity-30 pointer-events-none" style={{
          backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.1) 3px, rgba(0,0,0,0.1) 4px)"
        }} />

        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <span
            className="text-[10px] font-bold tracking-widest uppercase px-2 py-1 rounded-md"
            style={{ background: `${accent}22`, color: accent, border: `1px solid ${accent}44` }}
          >
            {game.category}
          </span>
        </div>

        {/* COMING SOON badge */}
        {game.is_coming_soon && (
          <div className="absolute top-3 right-3">
            <span
              className="text-[10px] font-black tracking-widest uppercase px-2 py-1 rounded-md animate-pulse"
              style={{ background: `${accent}33`, color: accent, border: `1px solid ${accent}66`, boxShadow: `0 0 10px ${accent}44` }}
            >
              COMING SOON
            </span>
          </div>
        )}

        {/* FREE badge */}
        {isFree && (
          <div className="absolute top-3 right-3">
            <span className="text-[10px] font-black tracking-widest uppercase px-2 py-1 rounded-md bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40">
              FREE
            </span>
          </div>
        )}

        {/* Game title */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
          <p className="text-base font-black text-white leading-tight">{game.title}</p>
        </div>
      </div>

      {/* Card body */}
      <div className="p-4">
        <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">{game.description}</p>

        <div className="flex items-center justify-between">
          <StarRating rating={4.2} />
          <div className="text-right">
            {isFree ? (
              <span className="text-sm font-black text-neon-cyan">FREE</span>
            ) : game.is_coming_soon ? (
              <span className="text-sm font-black" style={{ color: accent }}>₹{game.price}</span>
            ) : (
              <span className="text-sm font-black text-foreground">₹{game.price}</span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1 mt-3">
          <span
            className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded"
            style={{ background: `${accent}18`, color: accent }}
          >
            {game.category}
          </span>
          {game.is_coming_soon && (
            <span
              className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded"
              style={{ background: `${accent}18`, color: accent }}
            >
              Upcoming
            </span>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function GameModal({
  game,
  onClose,
  onAddToCart,
  isInCart,
}: {
  game: DbGame
  onClose: () => void
  onAddToCart: (g: DbGame) => void
  isInCart: boolean
}) {
  const { accent, gradient } = getPalette(game.category)
  const isFree = game.price === 0 && !game.is_coming_soon

  return (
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
        className="glass-panel rounded-2xl w-full max-w-2xl overflow-hidden relative"
        style={{ border: `1px solid ${accent}33` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 size-10 rounded-full flex items-center justify-center transition-all duration-200"
          style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)" }}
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
          <X className="size-5 text-white" />
        </button>

        {/* Hero banner */}
        <div className="relative h-52 sm:h-64 overflow-hidden" style={parseGradient(gradient)}>
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.08) 3px, rgba(0,0,0,0.08) 4px)"
          }} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

          {/* COMING SOON banner */}
          {game.is_coming_soon && (
            <div className="absolute top-4 left-6">
              <span
                className="flex items-center gap-1.5 text-xs font-black tracking-widest uppercase px-3 py-1.5 rounded-lg animate-pulse"
                style={{ background: `${accent}33`, color: accent, border: `1px solid ${accent}66`, boxShadow: `0 0 16px ${accent}44` }}
              >
                <Clock className="size-3" />
                COMING SOON
              </span>
            </div>
          )}

          <div className="absolute bottom-6 left-6">
            <div className="flex flex-wrap gap-2 mb-3">
              <span
                className="text-xs font-bold tracking-widest uppercase px-2.5 py-1 rounded-md"
                style={{ background: `${accent}22`, color: accent, border: `1px solid ${accent}44` }}
              >
                {game.category}
              </span>
              {isFree && (
                <span className="text-xs font-black tracking-widest uppercase px-2.5 py-1 rounded-md bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40">
                  FREE TO PLAY
                </span>
              )}
            </div>
            <h2 className="text-3xl font-black text-white">{game.title}</h2>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[50vh] overflow-y-auto">
          <p className="text-sm text-muted-foreground leading-relaxed mb-6">{game.description}</p>

          <Separator className="mb-6 bg-white/[0.06]" />

          {/* System requirements */}
          <h3 className="text-xs font-bold tracking-widest uppercase text-neon-cyan mb-4">
            System Requirements
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { icon: Monitor, label: "OS", value: "Windows 10/11 64-bit" },
              { icon: Cpu, label: "Processor", value: game.cpu },
              { icon: Layers, label: "Memory", value: game.ram },
              { icon: Cpu, label: "Graphics", value: game.gpu },
              { icon: HardDrive, label: "Storage", value: game.storage },
            ].map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="flex items-start gap-3 rounded-lg p-3"
                style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid oklch(1 0 0 / 0.06)" }}
              >
                <Icon className="size-4 text-muted-foreground shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">{label}</div>
                  <div className="text-xs text-foreground mt-0.5 font-medium">{value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between gap-4 px-6 py-4"
          style={{ borderTop: "1px solid oklch(1 0 0 / 0.06)" }}
        >
          <div>
            <div className="text-xs text-muted-foreground">Price</div>
            {isFree ? (
              <div className="text-2xl font-black text-neon-cyan">FREE</div>
            ) : (
              <div className="text-2xl font-black text-foreground">₹{game.price}</div>
            )}
          </div>

          {game.is_coming_soon ? (
            <div
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm tracking-wide"
              style={{ background: `${accent}10`, border: `1px solid ${accent}30`, color: accent }}
            >
              <Clock className="size-4" />
              Coming Soon
            </div>
          ) : (
            <button
              onClick={() => {
                onAddToCart(game)
                onClose()
              }}
              disabled={isInCart}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm tracking-wide transition-all duration-200"
              style={
                isInCart
                  ? { background: "oklch(1 0 0 / 0.06)", color: "oklch(0.55 0.02 220)", cursor: "not-allowed" }
                  : isFree
                  ? { background: `${accent}20`, border: `1px solid ${accent}50`, color: accent }
                  : { background: "oklch(0.9 0.19 196 / 0.15)", border: "1px solid oklch(0.9 0.19 196 / 0.5)", color: "var(--neon-cyan)" }
              }
            >
              <ShoppingCart className="size-4" />
              {isInCart ? "Already in Cart" : isFree ? "Claim Free" : "Add to Cart"}
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

export function GameStore({ cart, onAddToCart, onShowToast }: GameStoreProps) {
  const [games, setGames] = React.useState<DbGame[]>([])
  const [loading, setLoading] = React.useState(true)
  const [selectedGame, setSelectedGame] = React.useState<DbGame | null>(null)
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All")

  React.useEffect(() => {
    supabase
      .from("games")
      .select("id, title, description, price, is_coming_soon, image_keyword, category, cpu, gpu, ram, storage")
      .order("price", { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) setGames(data as DbGame[])
        setLoading(false)
      })
  }, [])

  const isInCart = (game: DbGame) => cart.some((i) => i.id === game.id)

  const handleAddToCart = (game: DbGame) => {
    const { accent } = getPalette(game.category)
    onAddToCart({
      id: game.id,
      title: game.title,
      price: game.price,
      quantity: 1,
      type: "game",
      isFree: game.price === 0 && !game.is_coming_soon,
      genre: game.category,
      accentColor: accent,
    })
    onShowToast(`"${game.title}" added to your cart!`)
  }

  const categories = ["All", ...Object.keys(CATEGORY_PALETTE)]

  const filteredGames = selectedCategory === "All"
    ? games
    : games.filter((g) => g.category === selectedCategory)

  return (
    <div className="min-h-screen relative">
      <div className="absolute inset-0 grid-bg pointer-events-none opacity-50" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neon-cyan/30 to-transparent" />
            <span className="text-xs font-bold tracking-widest uppercase text-neon-cyan">Indie Forge</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neon-cyan/30 to-transparent" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-center tracking-tighter mb-3">
            <span className="text-foreground">Game </span>
            <span className="text-neon-cyan">Store</span>
          </h1>
          <p className="text-center text-muted-foreground max-w-xl mx-auto">
            Browse{" "}
            <span className="text-foreground font-semibold">
              {loading ? "..." : `${games.length} hand-picked`}
            </span>{" "}
            indie games. Click any title for full details.
          </p>
        </motion.div>

        {/* Premium swipeable Category Selector */}
        {!loading && games.length > 0 && (
          <div className="relative mb-10 -mx-4 px-4 sm:mx-0 sm:px-0">
            {/* Ambient indicator gradient masks on mobile */}
            <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none sm:hidden" />
            <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none sm:hidden" />

            <div
              className="flex gap-2.5 overflow-x-auto no-scrollbar py-2 px-1 snap-x touch-pan-x"
              style={{ scrollbarWidth: "none" }}
            >
              {categories.map((cat) => {
                const isActive = selectedCategory === cat
                const palette = getPalette(cat)
                return (
                  <motion.button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    whileTap={{ scale: 0.95 }}
                    className={`snap-start px-4 py-2.5 text-xs font-black tracking-wider uppercase rounded-xl border transition-all duration-300 shrink-0 select-none ${
                      isActive
                        ? "text-white"
                        : "text-muted-foreground/70 hover:text-foreground hover:bg-white/[0.02]"
                    }`}
                    style={{
                      borderColor: isActive ? palette.accent : "oklch(1 0 0 / 0.08)",
                      background: isActive ? `${palette.accent}22` : "oklch(1 0 0 / 0.04)",
                      boxShadow: isActive ? `0 0 16px ${palette.accent}35` : "none",
                    }}
                  >
                    {cat}
                  </motion.button>
                )
              })}
            </div>
          </div>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <CardSkeleton />
              </motion.div>
            ))}
          </div>
        )}

        {/* Error / empty state */}
        {!loading && games.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 gap-4"
          >
            <Loader2 className="size-10 text-neon-cyan/40 animate-spin" />
            <p className="text-muted-foreground text-sm">No games found in the library.</p>
          </motion.div>
        )}

        {/* Category empty state */}
        {!loading && games.length > 0 && filteredGames.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <p className="text-muted-foreground text-sm mb-2">No games found matching "{selectedCategory}".</p>
            <button
              onClick={() => setSelectedCategory("All")}
              className="text-xs font-bold text-neon-cyan hover:underline"
            >
              Reset Category Filter
            </button>
          </motion.div>
        )}

        {/* Game grid — staggered entrance */}
        {!loading && filteredGames.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredGames.map((game, i) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03, duration: 0.45, ease: "easeOut" }}
              >
                <GameCard game={game} onClick={() => setSelectedGame(game)} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Game Modal */}
      <AnimatePresence>
        {selectedGame && (
          <GameModal
            game={selectedGame}
            onClose={() => setSelectedGame(null)}
            onAddToCart={handleAddToCart}
            isInCart={isInCart(selectedGame)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
