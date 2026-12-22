import * as React from "react"
import { motion, useScroll, useTransform, useSpring, useMotionValue, useVelocity, AnimatePresence } from "framer-motion"
import { ChevronRight, Sparkles, Star, Users, ArrowRight, ChevronLeft } from "lucide-react"
import gsap from "gsap"
import { supabase } from "@/lib/supabase"

type View = "home" | "store" | "gigs" | "dashboard" | "stories"

interface HomePageProps {
  setView: (v: View) => void
}

const STATS = [
  { label: "Games", value: 13, suffix: "+", icon: Sparkles },
  { label: "Active Players", value: 1200000, isFormatted: true, displayVal: "1.2M", icon: Users },
  { label: "Avg Rating", value: 4.7, isFloat: true, icon: Star },
]

// Interactive Floating Geometric Shapes Component (optimized size & frequency for mobile screens)
function FloatingShapes() {
  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)
  const springVelocity = useSpring(scrollVelocity, { stiffness: 80, damping: 25 })
  const velocityRotation = useTransform(springVelocity, [-2000, 2000], [-120, 120])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Abstract floating pyramid/triangle wireframe */}
      <motion.div
        className="absolute top-[22%] left-[4%] sm:left-[8%] size-16 sm:size-28 opacity-10 sm:opacity-15 text-neon-cyan"
        style={{
          rotate: useTransform(useTransform(scrollY, [0, 2000], [0, 360]), (r) => `${parseFloat(r.toString()) + parseFloat(velocityRotation.get().toString())}deg`),
        }}
      >
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
          <polygon points="50,15 90,85 10,85" />
          <line x1="50" y1="15" x2="50" y2="85" strokeDasharray="3 3" />
        </svg>
      </motion.div>

      {/* Abstract rotating Cube outline */}
      <motion.div
        className="absolute top-[58%] right-[4%] sm:right-[10%] size-20 sm:size-32 opacity-10 sm:opacity-15 text-neon-pink"
        style={{
          rotate: useTransform(useTransform(scrollY, [0, 2000], [0, -240]), (r) => `${parseFloat(r.toString()) - parseFloat(velocityRotation.get().toString())}deg`),
        }}
      >
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
          <rect x="25" y="25" width="50" height="50" />
          <rect x="35" y="15" width="50" height="50" strokeDasharray="2 2" />
          <line x1="25" y1="25" x2="35" y2="15" />
          <line x1="75" y1="25" x2="85" y2="15" />
          <line x1="25" y1="75" x2="35" y2="65" />
          <line x1="75" y1="75" x2="85" y2="65" />
        </svg>
      </motion.div>

      {/* Small floating cross */}
      <motion.div
        className="absolute top-[40%] left-[88%] size-8 sm:size-12 opacity-15 sm:opacity-20 text-neon-cyan"
        style={{
          y: useTransform(scrollY, [0, 1500], [0, -100]),
          rotate: useTransform(scrollY, [0, 2000], [0, 180]),
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-full h-full">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </motion.div>

      {/* Floating abstract ring */}
      <motion.div
        className="absolute bottom-[10%] left-[6%] sm:left-[15%] size-12 sm:size-20 opacity-15 sm:opacity-20 text-neon-pink"
        style={{
          y: useTransform(scrollY, [0, 1500], [0, 80]),
          rotate: useTransform(scrollY, [0, 2000], [0, -120]),
        }}
      >
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2" className="w-full h-full">
          <circle cx="50" cy="50" r="35" strokeDasharray="6 4" />
        </svg>
      </motion.div>
    </div>
  )
}

// Interactive Ambient Mouse-Linked Bokeh Light (Disabled / Static on Mobile for heavy optimization)
function MouseInteractiveBokeh() {
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springConfig = { stiffness: 45, damping: 20 }
  const smoothX = useSpring(mouseX, springConfig)
  const smoothY = useSpring(mouseY, springConfig)
  
  const [isMobile, setIsMobile] = React.useState(false)

  // Mobile roaming motion values for lightweight animated orbs
  const mobile1X = useMotionValue(0)
  const mobile1Y = useMotionValue(0)
  const mobile2X = useMotionValue(0)
  const mobile2Y = useMotionValue(0)

  const smoothMobile1X = useSpring(mobile1X, { stiffness: 30, damping: 12 })
  const smoothMobile1Y = useSpring(mobile1Y, { stiffness: 30, damping: 12 })
  const smoothMobile2X = useSpring(mobile2X, { stiffness: 30, damping: 12 })
  const smoothMobile2Y = useSpring(mobile2Y, { stiffness: 30, damping: 12 })

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    
    if (window.innerWidth >= 768) {
      const handleMouseMove = (e: MouseEvent) => {
        const { innerWidth, innerHeight } = window
        const x = (e.clientX / innerWidth - 0.5) * 120
        const y = (e.clientY / innerHeight - 0.5) * 120
        mouseX.set(x)
        mouseY.set(y)
      }
      window.addEventListener("mousemove", handleMouseMove)
      return () => {
        window.removeEventListener("resize", checkMobile)
        window.removeEventListener("mousemove", handleMouseMove)
      }
    }
    
    return () => window.removeEventListener("resize", checkMobile)
  }, [mouseX, mouseY, mobile1X, mobile1Y, mobile2X, mobile2Y])

  // Mobile roaming effect
  React.useEffect(() => {
    if (!isMobile) return
    let mounted = true
    const tick = () => {
      if (!mounted) return
      mobile1X.set((Math.random() - 0.5) * 140)
      mobile1Y.set((Math.random() - 0.5) * 100)
      mobile2X.set((Math.random() - 0.5) * 160)
      mobile2Y.set((Math.random() - 0.5) * 120)
    }
    tick()
    const id = setInterval(tick, 2200)
    return () => {
      mounted = false
      clearInterval(id)
    }
  }, [isMobile])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Cyan Glow Orb */}
      <motion.div
        className="absolute top-[15%] sm:top-[20%] left-[10%] sm:left-[20%] size-[250px] sm:size-[500px] rounded-full opacity-10 blur-[90px] sm:blur-[130px]"
        style={{
          background: "var(--neon-cyan)",
          x: isMobile ? smoothMobile1X : smoothX,
          y: isMobile ? smoothMobile1Y : smoothY,
        }}
      />
      {/* Pink Glow Orb */}
      <motion.div
        className="absolute bottom-[15%] sm:bottom-[20%] right-[5%] sm:right-[15%] size-[220px] sm:size-[450px] rounded-full opacity-10 blur-[80px] sm:blur-[120px]"
        style={{
          background: "var(--neon-pink)",
          x: isMobile ? useTransform(smoothMobile2X, (v) => -v * 1.3) : useTransform(smoothX, (v) => -v * 1.3),
          y: isMobile ? useTransform(smoothMobile2Y, (v) => -v * 1.3) : useTransform(smoothY, (v) => -v * 1.3),
        }}
      />
    </div>
  )
}

// Custom Premium Count Up / Ticker component using GSAP
function StatTicker({ value, isFloat, isFormatted, suffix = "" }: { value: number; isFloat?: boolean; isFormatted?: boolean; suffix?: string }) {
  const [currentVal, setCurrentVal] = React.useState(0)
  const elementRef = React.useRef<HTMLSpanElement>(null)

  React.useEffect(() => {
    const ctx = gsap.context(() => {
      const target = { val: 0 }
      gsap.to(target, {
        val: value,
        duration: 1.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: elementRef.current,
          start: "top 95%",
          toggleActions: "play none none none",
        },
        onUpdate: () => {
          setCurrentVal(target.val)
        }
      })
    }, elementRef)

    return () => ctx.revert()
  }, [value])

  const formatNumber = (num: number) => {
    if (isFormatted) {
      const millions = num / 1000000
      return `${millions.toFixed(1)}M`
    }
    if (isFloat) {
      return num.toFixed(1)
    }
    return Math.floor(num).toString()
  }

  return (
    <span ref={elementRef} className="font-black">
      {formatNumber(currentVal)}{suffix}
    </span>
  )
}

// 3D Card Hover & Mouse Spot Sheen Container (Optimized to fallback cleanly on mobile touch screens)
function TiltSpotlightCard({ children, borderStyleClass }: { children: React.ReactNode; borderStyleClass: string }) {
  const cardRef = React.useRef<HTMLDivElement>(null)
  
  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  
  const springRotateX = useSpring(rotateX, { stiffness: 150, damping: 15 })
  const springRotateY = useSpring(rotateY, { stiffness: 150, damping: 15 })

  const [touchDevice, setTouchDevice] = React.useState(false)

  React.useEffect(() => {
    const checkTouch = () => {
      setTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0)
    }
    checkTouch()
  }, [])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (touchDevice) return
    const card = cardRef.current
    if (!card) return
    
    const rect = card.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    card.style.setProperty("--mouse-x", `${x}px`)
    card.style.setProperty("--mouse-y", `${y}px`)

    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const angleX = -((y - centerY) / centerY) * 12
    const angleY = ((x - centerX) / centerX) * 12

    rotateX.set(angleX)
    rotateY.set(angleY)
  }

  const handleMouseLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <div className="neon-card-glow-wrapper group/card">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: touchDevice ? 0 : springRotateX,
          rotateY: touchDevice ? 0 : springRotateY,
          transformStyle: "preserve-3d",
        }}
        className={`neon-card-inner spotlight-card ${borderStyleClass} p-5 sm:p-6 transition-all duration-300`}
      >
        <div style={{ transform: touchDevice ? "none" : "translateZ(30px)" }}>
          {children}
        </div>
      </motion.div>
    </div>
  )
}

// 1. Featured Games swipeable horizontal scroller with touchPan support
function FeaturedGamesCarousel({ setView, storeGames, storeLoading, storeFetchError }: { setView: (v: View) => void; storeGames: any[]; storeLoading: boolean; storeFetchError: string | null }) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [scrollAmount, setScrollAmount] = React.useState(0)
  const [maxScroll, setMaxScroll] = React.useState(1)

  const updateScrollLimits = () => {
    if (containerRef.current) {
      const { scrollWidth, clientWidth } = containerRef.current
      setMaxScroll(scrollWidth - clientWidth || 1)
    }
  }

  React.useEffect(() => {
    updateScrollLimits()
    // Small delay to allow items to render fully
    const t = setTimeout(updateScrollLimits, 300)
    window.addEventListener("resize", updateScrollLimits)
    return () => {
      window.removeEventListener("resize", updateScrollLimits)
      clearTimeout(t)
    }
  }, [])

  const handleScroll = () => {
    if (containerRef.current) {
      setScrollAmount(containerRef.current.scrollLeft)
    }
  }

  const scroll = (direction: "left" | "right") => {
    if (containerRef.current) {
      const { clientWidth } = containerRef.current
      const offset = direction === "left" ? -clientWidth * 0.75 : clientWidth * 0.75
      containerRef.current.scrollBy({ left: offset, behavior: "smooth" })
    }
  }

  if (storeLoading || storeFetchError || storeGames.length === 0) {
    return (
      <div className="mb-16 sm:mb-20">
        <div className="flex items-center justify-between mb-6 px-2">
          <div>
            <span className="text-[10px] sm:text-xs font-bold tracking-widest text-neon-pink uppercase block">
              ✦ Trending Now ✦
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-0.5 text-foreground">
              Featured <span className="text-neon-cyan">Games</span>
            </h2>
          </div>
        </div>
        {storeFetchError ? (
          <div className="glass-panel rounded-3xl p-8 text-center text-sm sm:text-base text-red-400 border border-red-500/20">
            {storeFetchError}. Please refresh to retry.
          </div>
        ) : (
          <div className="flex gap-4 sm:gap-6 overflow-x-auto px-2 pb-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="w-[280px] sm:w-[350px] shrink-0 snap-start glass-panel rounded-2xl border border-white/[0.06] p-6 bg-black/30"
              >
                <div className="h-40 rounded-2xl bg-slate-900/70 animate-pulse mb-4" />
                <div className="h-4 bg-slate-800/70 rounded mb-3 animate-pulse" />
                <div className="h-4 w-3/4 bg-slate-800/70 rounded mb-2 animate-pulse" />
                <div className="h-4 w-1/2 bg-slate-800/70 rounded animate-pulse" />
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="mb-16 sm:mb-20">
      <div className="flex items-center justify-between mb-6 px-2">
        <div>
          <span className="text-[10px] sm:text-xs font-bold tracking-widest text-neon-pink uppercase block">
            ✦ Trending Now ✦
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-0.5 text-foreground">
            Featured <span className="text-neon-cyan">Games</span>
          </h2>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <button
            onClick={() => scroll("left")}
            disabled={scrollAmount <= 5}
            className={`size-9 rounded-lg glass-panel flex items-center justify-center border transition-all ${
              scrollAmount <= 5
                ? "opacity-40 cursor-not-allowed border-white/5"
                : "border-white/10 hover:border-neon-cyan hover:text-neon-cyan active:scale-95"
            }`}
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            onClick={() => scroll("right")}
            disabled={scrollAmount >= maxScroll - 5}
            className={`size-9 rounded-lg glass-panel flex items-center justify-center border transition-all ${
              scrollAmount >= maxScroll - 5
                ? "opacity-40 cursor-not-allowed border-white/5"
                : "border-white/10 hover:border-neon-pink hover:text-neon-pink active:scale-95"
            }`}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      {/* Swipeable Draggable Container */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar scroll-smooth px-2 pb-4 snap-x snap-mandatory touch-pan-x select-none"
        style={{ scrollbarWidth: "none" }}
      >
        {storeGames.map((game) => {
          const isFree = game.price === 0
          const accent = "#00F0FF"
          const gradientFromPalette = "background: linear-gradient(135deg, #050510 0%, #0a0a30 50%, #1a1a60 100%)"
          const match = gradientFromPalette.match(/background:\s*(.+)/)
          const cleanGradient = match ? match[1] : gradientFromPalette
          const defaultRating = 4.5
          const tags = [game.category || "Indie", game.is_coming_soon ? "Coming Soon" : "Available"].filter(Boolean)
          return (
            <motion.div
              key={game.id}
              className="w-[280px] sm:w-[350px] shrink-0 snap-start glass-panel rounded-2xl overflow-hidden border border-white/[0.06] flex flex-col justify-between group/carousel relative"
              whileHover={{ y: -4, borderColor: `${accent}55` }}
              transition={{ duration: 0.2 }}
            >
              {/* Background gradient block */}
              <div
                className="h-32 sm:h-40 relative flex items-end p-4 overflow-hidden"
                style={{ background: cleanGradient }}
              >
                {/* Decorative retro scanning lines */}
                <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
                  backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.15) 3px, rgba(0,0,0,0.15) 4px)"
                }} />
                
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent z-0" />
                
                <span className="absolute top-3 left-3 text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-black/40 border border-white/10 text-white z-10">
                  {game.category || "Indie"}
                </span>

                <div className="relative z-10 w-full flex items-center justify-between">
                  <h3 className="text-base sm:text-lg font-black text-white group-hover/carousel:text-neon-cyan transition-colors truncate pr-2">
                    {game.title}
                  </h3>
                  <div className="flex items-center gap-1 shrink-0 bg-black/40 px-2 py-0.5 rounded border border-white/5">
                    <Star className="size-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-[10px] font-bold text-white">{defaultRating.toFixed(1)}</span>
                  </div>
                </div>
              </div>

              {/* Content info */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between bg-black/20">
                <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed mb-4">
                  {game.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {tags.slice(0, 3).map((tag: string) => (
                    <span
                      key={tag}
                      className="text-[9px] font-medium tracking-wide uppercase px-2 py-0.5 rounded bg-white/[0.03] text-foreground/70 border border-white/[0.05]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Footer action */}
                <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest block">Price</span>
                    <span className="font-black text-sm text-foreground">
                      {isFree ? (
                        <span className="text-neon-cyan">FREE</span>
                      ) : (
                        `₹${game.price}`
                      )}
                    </span>
                  </div>

                  <button
                    onClick={() => setView("store")}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold uppercase transition-all"
                    style={{
                      background: `${accent}12`,
                      border: `1px solid ${accent}40`,
                      color: accent,
                    }}
                  >
                    Get Game
                    <ArrowRight className="size-3 group-hover/carousel:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Touch swipe indicators */}
      <div className="flex justify-center gap-1.5 mt-3 sm:hidden">
        {Array.from({ length: Math.max(1, storeGames.length) }).map((_, i) => {
          const isActive = Math.abs(scrollAmount - i * 296) < 148
          return (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isActive ? "w-4 bg-neon-cyan" : "w-1.5 bg-white/10"
              }`}
            />
          )
        })}
      </div>
    </div>
  )
}

// 2. Creative Live Player Log Terminal Widget
function ActivityTerminal({ storeGames }: { storeGames: any[] }) {
  const [logs, setLogs] = React.useState<string[]>([
    "❯ [SYSTEM] NEXUS PRIME core terminal online.",
    "❯ [STORY] Players are exploring the latest library releases.",
    "❯ [GIG] Premium editing packages are boosting creator output.",
    "❯ [LOBBY] Community activity is spiking with every launch.",
  ])

  React.useEffect(() => {
    const players = ["Viper", "Echo", "Ghost", "Neo", "Trinity", "Morphius", "Cipher", "Phoenix", "Rogue"]
    const gameTitles = storeGames.length
      ? storeGames.map((game) => game.title)
      : ["a top release", "the latest launch", "a community favorite", "a prime collection title"]
    const events = [
      "unlocked a rare developer trophy",
      "beaten a boss with 1 HP remaining",
      "purchased a flagship release",
      "rated a story 5 stars",
      "joined a cooperative multiplayer raid",
      "completed a seasonal challenge",
    ]

    const interval = setInterval(() => {
      const randomPlayer = players[Math.floor(Math.random() * players.length)]
      const randomGame = gameTitles[Math.floor(Math.random() * gameTitles.length)]
      const randomEvent = events[Math.floor(Math.random() * events.length)]
      const timestamp = new Date().toLocaleTimeString()

      const newLog = `❯ [${timestamp}] User '${randomPlayer}' ${randomEvent} in ${randomGame}.`
      
      setLogs((prev) => [newLog, ...prev.slice(0, 3)])
    }, 4000)

    return () => clearInterval(interval)
  }, [storeGames])

  return (
    <div className="glass-panel border border-neon-cyan/20 rounded-2xl p-4 font-mono text-xs text-neon-cyan/90 max-w-2xl mx-auto mb-16 sm:mb-20 shadow-[0_0_15px_oklch(0.9_0.19_196_/_0.04)] overflow-hidden">
      <div className="flex items-center justify-between border-b border-neon-cyan/20 pb-2 mb-3">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-red-500 animate-pulse" />
          <span className="size-2 rounded-full bg-yellow-500" />
          <span className="size-2 rounded-full bg-green-500" />
          <span className="font-bold tracking-wide uppercase text-[9px] text-muted-foreground ml-2">
            NEXUS LIVE PLAYER ACTIVITY & DRIFT FEED
          </span>
        </div>
        <div className="text-[9px] text-muted-foreground font-semibold">PING: 14MS</div>
      </div>
      <div className="space-y-1.5 h-[80px] overflow-y-auto no-scrollbar scroll-smooth">
        <AnimatePresence initial={false}>
          {logs.map((log, index) => (
            <motion.div
              key={log}
              initial={{ opacity: 0, x: -10, height: 0 }}
              animate={{ opacity: 1 - index * 0.22, x: 0, height: "auto" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="truncate whitespace-nowrap leading-relaxed"
            >
              {log}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

export function HomePage({ setView }: HomePageProps) {
  const [storeGames, setStoreGames] = React.useState<any[]>([])
  const [storeLoading, setStoreLoading] = React.useState(true)
  const [storeFetchError, setStoreFetchError] = React.useState<string | null>(null)

  React.useEffect(() => {
    setStoreLoading(true)
    setStoreFetchError(null)
    supabase
      .from("games")
      .select("id, title, description, price, is_coming_soon, image_keyword, category, cpu, gpu, ram, storage")
      .order("price", { ascending: true })
      .then(({ data, error }) => {
        if (error) {
          setStoreFetchError(error.message || "Unable to load games")
        } else if (data) {
          setStoreGames(data as any[])
        }
        setStoreLoading(false)
      })
  }, [])

  const PARTNERED_GAMES = storeGames.length
    ? storeGames.map((g) => g.title).slice(0, 13)
    : storeLoading
    ? ["Loading games..."]
    : storeFetchError
    ? [storeFetchError]
    : ["No games available yet"]

  const heroTitleRef = React.useRef<HTMLHeadingElement>(null)
  const badgeRef = React.useRef<HTMLDivElement>(null)
  const descriptionRef = React.useRef<HTMLParagraphElement>(null)
  const buttonsRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const ctx = gsap.context(() => {
      const chars = heroTitleRef.current?.querySelectorAll(".char-span")
      if (chars && chars.length > 0) {
        gsap.from(chars, {
          yPercent: 130,
          opacity: 0,
          rotateX: -45,
          stagger: 0.04,
          duration: 1.2,
          ease: "power4.out",
        })
      }

      gsap.from(badgeRef.current, {
        scale: 0.8,
        opacity: 0,
        duration: 1.0,
        ease: "back.out(1.5)",
        delay: 0.2,
      })

      gsap.from(descriptionRef.current, {
        y: 20,
        opacity: 0,
        duration: 1.0,
        ease: "power3.out",
        delay: 0.3,
      })

      gsap.from(buttonsRef.current, {
        y: 25,
        opacity: 0,
        duration: 1.0,
        ease: "power3.out",
        delay: 0.4,
      })
    })

    return () => ctx.revert()
  }, [])

  const containerRef = React.useRef<HTMLDivElement>(null)
  const { scrollY } = useScroll()

  // Responsive scroll linked scaling & fading for mobile and desktop screens
  const [isMobileScreen, setIsMobileScreen] = React.useState(false)
  React.useEffect(() => {
    const handleResize = () => setIsMobileScreen(window.innerWidth < 640)
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const heroY = useTransform(scrollY, [0, 800], [0, isMobileScreen ? -40 : -100])
  const heroScale = useTransform(scrollY, [0, 800], [1, isMobileScreen ? 0.94 : 0.88])
  const heroOpacity = useTransform(scrollY, [0, 600], [1, 0])

  // Scroll ticker values for secondary scroller perspective offsets
  const scrollerLeftX = useTransform(scrollY, [0, 1000], [0, -150])
  const scrollerRightX = useTransform(scrollY, [0, 1000], [-150, 0])

  return (
    <div ref={containerRef} className="min-h-screen relative overflow-hidden bg-background">
      {/* Background elements */}
      <div className="absolute inset-0 grid-bg pointer-events-none z-0" />
      <div className="absolute inset-0 hero-glow pointer-events-none z-0" />

      {/* Kinetic Ambient Orbs & Floating Geometry shapes */}
      <MouseInteractiveBokeh />
      <FloatingShapes />

      {/* Top ambient scroll progress line */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-neon-cyan via-pink-500 to-neon-pink z-50 origin-left"
        style={{ scaleX: useTransform(scrollY, [0, 1200], [0, 1]) }}
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-32 sm:pt-40 pb-24 z-10">
        
        {/* HERO SECTION CONTAINER */}
        <motion.div style={{ y: heroY, scale: heroScale, opacity: heroOpacity }} className="will-change-transform">
          {/* Hero badge */}
          <div ref={badgeRef} className="flex justify-center mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-2 glass-panel neon-border-cyan rounded-full px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm text-neon-cyan relative overflow-hidden group">
              <span className="size-2 rounded-full bg-neon-cyan animate-pulse shrink-0" />
              <span className="font-medium tracking-wide">Indie Forge — Open Platform</span>
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </div>
          </div>

          {/* Main Kinetic Headline */}
          <div className="text-center mb-4 sm:mb-6">
            <h1 ref={heroTitleRef} className="text-4xl sm:text-7xl font-black tracking-tighter mb-2 leading-none perspective-1000 select-none">
              <span className="inline-block overflow-hidden kinetic-reveal">
                <span className="char-span inline-block text-neon-cyan mr-[1px] sm:mr-[2px]">N</span>
                <span className="char-span inline-block text-neon-cyan mr-[1px] sm:mr-[2px]">E</span>
                <span className="char-span inline-block text-neon-cyan mr-[1px] sm:mr-[2px]">X</span>
                <span className="char-span inline-block text-neon-cyan mr-[1px] sm:mr-[2px]">U</span>
                <span className="char-span inline-block text-neon-cyan mr-[3px] sm:mr-[6px]">S</span>
              </span>
              <span className="inline-block overflow-hidden kinetic-reveal">
                <span className="char-span inline-block text-foreground mr-[1px] sm:mr-[2px]">P</span>
                <span className="char-span inline-block text-foreground mr-[1px] sm:mr-[2px]">R</span>
                <span className="char-span inline-block text-foreground mr-[1px] sm:mr-[2px]">I</span>
                <span className="char-span inline-block text-foreground mr-[1px] sm:mr-[2px]">M</span>
                <span className="char-span inline-block text-foreground">E</span>
              </span>
            </h1>
            <p
              className="text-2xl sm:text-5xl font-black tracking-tighter uppercase tracking-wider sm:tracking-widest animate-pulse duration-3000"
              style={{ color: "var(--neon-pink)", textShadow: "0 0 16px oklch(0.62 0.3 340 / 0.8)" }}
            >
              Indie Forge
            </p>
          </div>

          {/* Subheadline */}
          <p
            ref={descriptionRef}
            className="text-center text-base sm:text-xl text-muted-foreground max-w-xl sm:max-w-2xl mx-auto mb-10 sm:mb-12 leading-relaxed px-2"
          >
            Discover unique indie games crafted by visionary developers.
            <span className="text-foreground font-medium block sm:inline"> Start playing today.</span>
          </p>

          {/* CTA Buttons */}
          <div
            ref={buttonsRef}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-16 sm:mb-20 px-4 sm:px-0"
          >
            <button
              onClick={() => setView("store")}
              className="btn-neon-cyan rounded-xl px-6 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base font-bold tracking-wide flex items-center gap-2 w-full sm:w-auto justify-center group/btn relative overflow-hidden shrink-0"
            >
              <span className="relative z-10 flex items-center gap-2">
                Enter Game Store
                <ChevronRight className="size-4 sm:size-5 group-hover/btn:translate-x-1 transition-transform" />
              </span>
              <span className="absolute inset-0 bg-gradient-to-r from-neon-cyan/20 to-transparent -translate-x-full group-hover/btn:translate-x-0 transition-transform duration-500" />
            </button>
            <button
              onClick={() => setView("gigs")}
              className="btn-neon-pink rounded-xl px-6 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base font-bold tracking-wide flex items-center gap-2 w-full sm:w-auto justify-center group/btn relative overflow-hidden shrink-0"
            >
              <span className="relative z-10 flex items-center gap-2">
                Explore Gigs
                <ChevronRight className="size-4 sm:size-5 group-hover/btn:translate-x-1 transition-transform" />
              </span>
              <span className="absolute inset-0 bg-gradient-to-r from-neon-pink/20 to-transparent -translate-x-full group-hover/btn:translate-x-0 transition-transform duration-500" />
            </button>
          </div>
        </motion.div>

        {/* MULTIPLE KINETIC SCROLLING MARQUEE ELEMENTS (Adds rich dynamic motion) */}
        <div className="relative overflow-hidden w-full py-6 sm:py-8 mb-16 sm:mb-20 rounded-2xl glass-panel border border-white/[0.04]">
          <div className="absolute inset-y-0 left-0 w-12 sm:w-24 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-12 sm:w-24 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
          
          <div className="text-[10px] sm:text-xs font-bold tracking-widest text-neon-cyan uppercase text-center mb-4 opacity-70">
            ✦ Partnered Creators & Games ✦
          </div>

          {/* Marquee Row 1 (Moves left, tied to scroll + base speed) */}
          <motion.div 
            style={{ x: scrollerLeftX }}
            className="flex gap-4 sm:gap-6 whitespace-nowrap mb-3 sm:mb-4 will-change-transform"
          >
            {[...PARTNERED_GAMES, ...PARTNERED_GAMES].map((game, idx) => (
              <span 
                key={idx} 
                className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-white/[0.03] border border-white/[0.05] text-xs sm:text-sm font-semibold text-foreground/80 hover:text-neon-cyan hover:border-neon-cyan/40 transition-colors cursor-default"
              >
                <Sparkles className="size-3 sm:size-4 text-neon-cyan animate-pulse" />
                {game}
              </span>
            ))}
          </motion.div>

          {/* Marquee Row 2 (Moves right, tied to scroll + base speed) */}
          <motion.div 
            style={{ x: scrollerRightX }}
            className="flex gap-4 sm:gap-6 whitespace-nowrap will-change-transform"
          >
            {[...PARTNERED_GAMES, ...PARTNERED_GAMES].reverse().map((game, idx) => (
              <span 
                key={idx} 
                className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-white/[0.03] border border-white/[0.05] text-xs sm:text-sm font-semibold text-foreground/80 hover:text-neon-pink hover:border-neon-pink/40 transition-colors cursor-default"
              >
                <ArrowRight className="size-3 sm:size-4 text-neon-pink" />
                {game}
              </span>
            ))}
          </motion.div>
        </div>

        {/* 1. FEATURED GAMES CAROUSEL SCROLLER */}
        <FeaturedGamesCarousel
          setView={setView}
          storeGames={storeGames}
          storeLoading={storeLoading}
          storeFetchError={storeFetchError}
        />

        {/* 2. REAL-TIME ACTIVITY TERMINAL WIDGET */}
        <ActivityTerminal storeGames={storeGames} />

        {/* LOWER SECTION LAYER */}
        <motion.div
          initial={{ opacity: 0, y: 80 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-20"
        >
          {/* Stats bar with Viewport Triggered GSAP Counters */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-2xl mx-auto mb-16 sm:mb-20 px-2 sm:px-0">
            {STATS.map((stat, i) => (
              <div key={i} className="glass-panel neon-border-cyan rounded-xl p-3 sm:p-4 text-center hover:scale-[1.05] transition-transform duration-300">
                <stat.icon className="size-4 sm:size-5 text-neon-cyan mx-auto mb-1.5 sm:mb-2 animate-bounce duration-3000" />
                <div className="text-lg sm:text-2xl font-black text-neon-cyan">
                  <StatTicker
                    value={stat.value}
                    isFloat={stat.isFloat}
                    isFormatted={stat.isFormatted}
                    suffix={stat.suffix}
                  />
                </div>
                <div className="text-[10px] sm:text-xs text-muted-foreground font-medium tracking-wide mt-0.5 leading-tight">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Premium Feature cards with 3D Tilt + Conic Border Trace + Hover Spotlight */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 px-2 sm:px-0">
            {[
              {
                icon: "🎮",
                title: "Curated Indie Games",
                desc: "Hand-picked titles from passionate indie developers around the globe.",
                color: "neon-border-cyan",
              },
              {
                icon: "⚡",
                title: "Instant Downloads",
                desc: "Purchase and download instantly with no DRM restrictions.",
                color: "neon-border-pink",
              },
              {
                icon: "📖",
                title: "Dev Stories",
                desc: "Read behind-the-scenes stories from the creators themselves.",
                color: "neon-border-cyan",
              },
            ].map((feat, i) => (
              <TiltSpotlightCard key={i} borderStyleClass={feat.color}>
                <div className="text-3xl sm:text-4xl mb-3 sm:mb-4 transform group-hover/card:scale-110 group-hover/card:-translate-y-1 transition-transform duration-300 select-none">
                  {feat.icon}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-foreground mb-1 sm:mb-2 group-hover/card:text-neon-cyan transition-colors">
                  {feat.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {feat.desc}
                </p>
              </TiltSpotlightCard>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
