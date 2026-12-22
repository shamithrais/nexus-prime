import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronRight, Monitor, Radio, Camera } from "lucide-react"
import { EDITING_GIGS } from "@/lib/gigData"
import type { CartItem } from "@/lib/gameData"

interface EditingGigsProps {
  cart: CartItem[]
  onAddToCart: (item: CartItem) => void
  onShowToast: (msg: string, variant?: "success" | "error") => void
}

interface PackageOption {
  id: string
  name: string
  duration: string
  price: number
}

const LONGFORM_PACKAGES: PackageOption[] = [
  { id: "basic", name: "Basic", duration: "<5 Mins", price: 800 },
  { id: "standard", name: "Standard", duration: "<10 Mins", price: 1000 },
  { id: "cinematic", name: "Cinematic", duration: "Up to 30 Mins", price: 2000 },
]

const THUMBNAIL_OPTIONS: PackageOption[] = [
  { id: "single", name: "Single Design", duration: "1 Design", price: 100 },
  { id: "ab", name: "A/B Testing Pack", duration: "3 Designs", price: 250 },
]


function PackageSelectorModal({
  open,
  onClose,
  gig,
  packages,
  onSelect,
}: {
  open: boolean
  onClose: () => void
  gig: (typeof EDITING_GIGS)[0]
  packages: PackageOption[]
  onSelect: (pkg: PackageOption) => void
}) {
  const [selected, setSelected] = React.useState<string | null>(null)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-full max-w-md rounded-2xl p-6 backdrop-blur-xl border border-white/10"
            style={{
              background: "oklch(0.12 0.008 264 / 0.95)",
              boxShadow: "0 8px 32px oklch(0.62 0.3 340 / 0.15)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              ✕
            </button>

            <h3 className="text-xl font-black mb-6 text-foreground">{gig.heading}</h3>

            <div className="space-y-3 mb-6">
              {packages.map((pkg) => (
                <motion.button
                  key={pkg.id}
                  onClick={() => setSelected(pkg.id)}
                  className="relative w-full p-4 rounded-lg text-left transition-all"
                  style={{
                    background:
                      selected === pkg.id
                        ? "oklch(0.62 0.3 340 / 0.15)"
                        : "oklch(1 0 0 / 0.04)",
                    border:
                      selected === pkg.id
                        ? "1px solid oklch(0.62 0.3 340 / 0.6)"
                        : "1px solid oklch(0.9 0.19 196 / 0.2)",
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-bold text-foreground">{pkg.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">{pkg.duration}</p>
                    </div>
                    <p
                      className="font-black text-lg"
                      style={{ color: "var(--neon-cyan)" }}
                    >
                      ₹{pkg.price}
                    </p>
                  </div>
                  {selected === pkg.id && (
                    <motion.div
                      className="absolute top-2 right-2"
                      style={{ color: "var(--neon-pink)" }}
                    >
                      ✓
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>

            <motion.button
              onClick={() => {
                if (selected) {
                  const pkg = packages.find((p) => p.id === selected)!
                  onSelect(pkg)
                  onClose()
                }
              }}
              disabled={!selected}
              className="w-full py-3 rounded-lg font-black text-sm tracking-widest uppercase transition-all"
              style={{
                background:
                  selected
                    ? "linear-gradient(135deg, oklch(0.9 0.19 196 / 0.25), oklch(0.62 0.3 340 / 0.25))"
                    : "oklch(1 0 0 / 0.06)",
                border: selected
                  ? "1px solid oklch(0.9 0.19 196 / 0.4)"
                  : "1px solid oklch(1 0 0 / 0.1)",
                color: selected ? "var(--neon-cyan)" : "oklch(0.55 0.02 220)",
                cursor: selected ? "pointer" : "not-allowed",
              }}
              whileHover={selected ? { scale: 1.02 } : {}}
              whileTap={selected ? { scale: 0.98 } : {}}
            >
              Add to Cart
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function EditingGigs({ onAddToCart, onShowToast }: EditingGigsProps) {
  const [longformModalOpen, setLongformModalOpen] = React.useState(false)
  const [thumbnailModalOpen, setThumbnailModalOpen] = React.useState(false)

  const handleAddShorts = () => {
    const gig = EDITING_GIGS[0]
    onAddToCart({
      id: `gig-${gig.id}`,
      title: gig.title,
      price: gig.basePrice,
      quantity: 1,
      type: "service",
    })
    onShowToast(`${gig.title} added to cart!`)
  }

  const handleAddLongform = (pkg: PackageOption) => {
    const gig = EDITING_GIGS[1]
    onAddToCart({
      id: `gig-${gig.id}-${pkg.id}`,
      title: `${gig.title} - ${pkg.name}`,
      price: pkg.price,
      quantity: 1,
      type: "service",
    })
    onShowToast(`${gig.title} (${pkg.name}) added to cart!`)
  }

  const handleAddThumbnail = (pkg: PackageOption) => {
    const gig = EDITING_GIGS[2]
    onAddToCart({
      id: `gig-${gig.id}-${pkg.id}`,
      title: `${gig.title} - ${pkg.name}`,
      price: pkg.price,
      quantity: 1,
      type: "service",
    })
    onShowToast(`${gig.title} (${pkg.name}) added to cart!`)
  }

  const handleAddWedding = () => {
    const gig = EDITING_GIGS[3]
    onAddToCart({
      id: `gig-${gig.id}`,
      title: gig.title,
      price: gig.basePrice,
      quantity: 1,
      type: "service",
    })
    onShowToast(`${gig.title} added to cart!`)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  }

  return (
    <div className="min-h-screen relative overflow-hidden pt-24 pb-16">
      {/* Background effects */}
      <div className="absolute inset-0 grid-bg pointer-events-none" />
      <div className="absolute inset-0 hero-glow pointer-events-none" />

      <div className="absolute top-1/3 left-1/4 size-96 rounded-full opacity-5 blur-3xl pointer-events-none"
        style={{ background: "var(--neon-pink)" }}
      />
      <div className="absolute bottom-1/3 right-1/4 size-80 rounded-full opacity-5 blur-3xl pointer-events-none"
        style={{ background: "var(--neon-cyan)" }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-neon-cyan text-sm font-bold tracking-widest uppercase mb-4">
            Premium Services
          </p>
          <h1 className="text-5xl sm:text-6xl font-black tracking-tighter mb-4">
            Editing Gigs <span style={{ color: "var(--neon-pink)" }}>Marketplace</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Professional video editing services. Trusted by creators worldwide.
          </p>
        </motion.div>

        {/* Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Card 1: Pro Shorts */}
          <motion.div
            variants={itemVariants}
            className="group relative rounded-2xl overflow-hidden backdrop-blur-sm border border-white/10 transition-all duration-500"
            style={{
              background: "oklch(0.12 0.008 264 / 0.6)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
            }}
            whileHover={{
              boxShadow: "0 0 24px oklch(0.9 0.19 196 / 0.3)",
            }}
          >
            {/* Glowing border on hover */}
            <motion.div
              className="absolute inset-0 rounded-2xl pointer-events-none"
              style={{
                border: "1px solid oklch(0.9 0.19 196 / 0.2)",
              }}
              whileHover={{
                boxShadow: "inset 0 0 20px oklch(0.9 0.19 196 / 0.2)",
              }}
            />

            <div className="relative p-6 flex flex-col h-full">
              {/* Aspect indicator */}
              <div className="inline-flex items-center gap-2 mb-4 w-fit">
                <div
                  className="px-3 py-1 rounded-full text-xs font-bold"
                  style={{
                    background: "oklch(0.9 0.19 196 / 0.15)",
                    color: "var(--neon-cyan)",
                  }}
                >
                  9:16 Vertical
                </div>
              </div>

              <h3 className="text-2xl font-black mb-2">{EDITING_GIGS[0].heading}</h3>
              <p className="text-muted-foreground text-sm mb-6 flex-1">
                {EDITING_GIGS[0].description}
              </p>

              {/* Tech Specs */}
              <div className="space-y-3 mb-6 pb-6 border-b border-white/10">
                <div className="text-xs space-y-2">
                  <p>
                    <span className="text-muted-foreground">Software:</span>{" "}
                    <span className="text-foreground font-medium">
                      {EDITING_GIGS[0].software.join(", ")}
                    </span>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Turnaround:</span>{" "}
                    <span className="text-foreground font-medium">{EDITING_GIGS[0].turnaround}</span>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Revisions:</span>{" "}
                    <span className="text-foreground font-medium">{EDITING_GIGS[0].revisions}</span>
                  </p>
                </div>
              </div>

              {/* Use Cases */}
              <div className="flex flex-wrap gap-2 mb-6">
                {EDITING_GIGS[0].useCases.map((uc) => (
                  <motion.div
                    key={uc}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium"
                    style={{
                      background: "oklch(0.62 0.3 340 / 0.12)",
                      color: "var(--neon-pink)",
                      border: "1px solid oklch(0.62 0.3 340 / 0.3)",
                    }}
                  >
                    <Camera className="size-3" />
                    {uc}
                  </motion.div>
                ))}
              </div>

              {/* Price & CTA */}
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-muted-foreground text-xs mb-1">Starting at</p>
                  <p className="text-3xl font-black" style={{ color: "var(--neon-cyan)" }}>
                    ₹{EDITING_GIGS[0].basePrice}
                  </p>
                </div>
                <motion.button
                  onClick={handleAddShorts}
                  className="px-4 py-2.5 rounded-lg font-bold text-xs tracking-widest uppercase flex items-center gap-2"
                  style={{
                    background: "oklch(0.9 0.19 196 / 0.15)",
                    border: "1px solid oklch(0.9 0.19 196 / 0.4)",
                    color: "var(--neon-cyan)",
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Add
                  <ChevronRight className="size-3" />
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Card 2: Long-Form YouTube */}
          <motion.div
            variants={itemVariants}
            className="group relative rounded-2xl overflow-hidden backdrop-blur-sm border border-white/10 transition-all duration-500"
            style={{
              background: "oklch(0.12 0.008 264 / 0.6)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
            }}
            whileHover={{
              boxShadow: "0 0 24px oklch(0.62 0.3 340 / 0.3)",
            }}
          >
            <motion.div
              className="absolute inset-0 rounded-2xl pointer-events-none"
              style={{
                border: "1px solid oklch(0.62 0.3 340 / 0.2)",
              }}
              whileHover={{
                boxShadow: "inset 0 0 20px oklch(0.62 0.3 340 / 0.2)",
              }}
            />

            <div className="relative p-6 flex flex-col h-full">
              <div className="inline-flex items-center gap-2 mb-4 w-fit">
                <div
                  className="px-3 py-1 rounded-full text-xs font-bold"
                  style={{
                    background: "oklch(0.62 0.3 340 / 0.15)",
                    color: "var(--neon-pink)",
                  }}
                >
                  16:9 Landscape
                </div>
              </div>

              <h3 className="text-2xl font-black mb-2">{EDITING_GIGS[1].heading}</h3>
              <p className="text-muted-foreground text-sm mb-6 flex-1">
                {EDITING_GIGS[1].description}
              </p>

              {/* Tech Specs */}
              <div className="space-y-3 mb-6 pb-6 border-b border-white/10">
                <div className="text-xs space-y-2">
                  <p>
                    <span className="text-muted-foreground">Software:</span>{" "}
                    <span className="text-foreground font-medium">
                      {EDITING_GIGS[1].software.join(", ")}
                    </span>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Turnaround:</span>{" "}
                    <span className="text-foreground font-medium">{EDITING_GIGS[1].turnaround}</span>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Revisions:</span>{" "}
                    <span className="text-foreground font-medium">{EDITING_GIGS[1].revisions}</span>
                  </p>
                </div>
              </div>

              {/* Use Cases */}
              <div className="flex flex-wrap gap-2 mb-6">
                {EDITING_GIGS[1].useCases.map((uc) => (
                  <motion.div
                    key={uc}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium"
                    style={{
                      background: "oklch(0.62 0.3 340 / 0.12)",
                      color: "var(--neon-pink)",
                      border: "1px solid oklch(0.62 0.3 340 / 0.3)",
                    }}
                  >
                    <Monitor className="size-3" />
                    {uc}
                  </motion.div>
                ))}
              </div>

              {/* Price & CTA */}
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-muted-foreground text-xs mb-1">₹{EDITING_GIGS[1].basePrice} - ₹{EDITING_GIGS[1].maxPrice}</p>
                  <p className="text-xs text-muted-foreground">Choose package</p>
                </div>
                <motion.button
                  onClick={() => setLongformModalOpen(true)}
                  className="px-4 py-2.5 rounded-lg font-bold text-xs tracking-widest uppercase flex items-center gap-2"
                  style={{
                    background: "oklch(0.62 0.3 340 / 0.15)",
                    border: "1px solid oklch(0.62 0.3 340 / 0.4)",
                    color: "var(--neon-pink)",
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Select
                  <ChevronRight className="size-3" />
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Card 3: Thumbnail Design */}
          <motion.div
            variants={itemVariants}
            className="group relative rounded-2xl overflow-hidden backdrop-blur-sm border border-white/10 transition-all duration-500"
            style={{
              background: "oklch(0.12 0.008 264 / 0.6)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
            }}
            whileHover={{
              boxShadow: "0 0 24px oklch(0.9 0.19 196 / 0.3)",
            }}
          >
            <motion.div
              className="absolute inset-0 rounded-2xl pointer-events-none"
              style={{
                border: "1px solid oklch(0.9 0.19 196 / 0.2)",
              }}
              whileHover={{
                boxShadow: "inset 0 0 20px oklch(0.9 0.19 196 / 0.2)",
              }}
            />

            <div className="relative p-6 flex flex-col h-full">
              <div className="inline-flex items-center gap-2 mb-4 w-fit">
                <div
                  className="px-3 py-1 rounded-full text-xs font-bold"
                  style={{
                    background: "oklch(0.9 0.19 196 / 0.15)",
                    color: "var(--neon-cyan)",
                  }}
                >
                  1:1 Square
                </div>
              </div>

              <h3 className="text-2xl font-black mb-2">{EDITING_GIGS[2].heading}</h3>
              <p className="text-muted-foreground text-sm mb-6 flex-1">
                {EDITING_GIGS[2].description}
              </p>

              {/* Tech Specs */}
              <div className="space-y-3 mb-6 pb-6 border-b border-white/10">
                <div className="text-xs space-y-2">
                  <p>
                    <span className="text-muted-foreground">Software:</span>{" "}
                    <span className="text-foreground font-medium">
                      {EDITING_GIGS[2].software.join(", ")}
                    </span>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Turnaround:</span>{" "}
                    <span className="text-foreground font-medium">{EDITING_GIGS[2].turnaround}</span>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Revisions:</span>{" "}
                    <span className="text-foreground font-medium">{EDITING_GIGS[2].revisions}</span>
                  </p>
                </div>
              </div>

              {/* Use Cases */}
              <div className="flex flex-wrap gap-2 mb-6">
                {EDITING_GIGS[2].useCases.map((uc) => (
                  <motion.div
                    key={uc}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium"
                    style={{
                      background: "oklch(0.9 0.19 196 / 0.12)",
                      color: "var(--neon-cyan)",
                      border: "1px solid oklch(0.9 0.19 196 / 0.3)",
                    }}
                  >
                    <Radio className="size-3" />
                    {uc}
                  </motion.div>
                ))}
              </div>

              {/* Price & CTA */}
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-muted-foreground text-xs mb-1">₹{EDITING_GIGS[2].basePrice} - ₹{EDITING_GIGS[2].maxPrice}</p>
                  <p className="text-xs text-muted-foreground">Choose package</p>
                </div>
                <motion.button
                  onClick={() => setThumbnailModalOpen(true)}
                  className="px-4 py-2.5 rounded-lg font-bold text-xs tracking-widest uppercase flex items-center gap-2"
                  style={{
                    background: "oklch(0.9 0.19 196 / 0.15)",
                    border: "1px solid oklch(0.9 0.19 196 / 0.4)",
                    color: "var(--neon-cyan)",
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Select
                  <ChevronRight className="size-3" />
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Card 4: Cinematic Wedding */}
          <motion.div
            variants={itemVariants}
            className="group relative rounded-2xl overflow-hidden backdrop-blur-sm border border-white/10 transition-all duration-500"
            style={{
              background: "oklch(0.12 0.008 264 / 0.6)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
            }}
            whileHover={{
              boxShadow: "0 0 24px oklch(0.62 0.3 340 / 0.3)",
            }}
          >
            <motion.div
              className="absolute inset-0 rounded-2xl pointer-events-none"
              style={{
                border: "1px solid oklch(0.62 0.3 340 / 0.2)",
              }}
              whileHover={{
                boxShadow: "inset 0 0 20px oklch(0.62 0.3 340 / 0.2)",
              }}
            />

            <div className="relative p-6 flex flex-col h-full">
              <div className="inline-flex items-center gap-2 mb-4 w-fit">
                <div
                  className="px-3 py-1 rounded-full text-xs font-bold"
                  style={{
                    background: "oklch(0.62 0.3 340 / 0.15)",
                    color: "var(--neon-pink)",
                  }}
                >
                  Premium Service
                </div>
              </div>

              <h3 className="text-2xl font-black mb-2">{EDITING_GIGS[3].heading}</h3>
              <p className="text-muted-foreground text-sm mb-6 flex-1">
                {EDITING_GIGS[3].description}
              </p>

              {/* Tech Specs */}
              <div className="space-y-3 mb-6 pb-6 border-b border-white/10">
                <div className="text-xs space-y-2">
                  <p>
                    <span className="text-muted-foreground">Software:</span>{" "}
                    <span className="text-foreground font-medium">
                      {EDITING_GIGS[3].software.join(", ")}
                    </span>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Turnaround:</span>{" "}
                    <span className="text-foreground font-medium">{EDITING_GIGS[3].turnaround}</span>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Revisions:</span>{" "}
                    <span className="text-foreground font-medium">{EDITING_GIGS[3].revisions}</span>
                  </p>
                </div>
              </div>

              {/* Use Cases */}
              <div className="flex flex-wrap gap-2 mb-6">
                {EDITING_GIGS[3].useCases.map((uc) => (
                  <motion.div
                    key={uc}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium"
                    style={{
                      background: "oklch(0.62 0.3 340 / 0.12)",
                      color: "var(--neon-pink)",
                      border: "1px solid oklch(0.62 0.3 340 / 0.3)",
                    }}
                  >
                    <Camera className="size-3" />
                    {uc}
                  </motion.div>
                ))}
              </div>

              {/* Price & CTA */}
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-muted-foreground text-xs mb-1">Starting at</p>
                  <p className="text-3xl font-black" style={{ color: "var(--neon-pink)" }}>
                    ₹{EDITING_GIGS[3].basePrice}
                  </p>
                </div>
                <motion.button
                  onClick={handleAddWedding}
                  className="px-4 py-2.5 rounded-lg font-bold text-xs tracking-widest uppercase flex items-center gap-2"
                  style={{
                    background: "oklch(0.62 0.3 340 / 0.15)",
                    border: "1px solid oklch(0.62 0.3 340 / 0.4)",
                    color: "var(--neon-pink)",
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Add
                  <ChevronRight className="size-3" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Modals */}
      <PackageSelectorModal
        open={longformModalOpen}
        onClose={() => setLongformModalOpen(false)}
        gig={EDITING_GIGS[1]}
        packages={LONGFORM_PACKAGES}
        onSelect={handleAddLongform}
      />

      <PackageSelectorModal
        open={thumbnailModalOpen}
        onClose={() => setThumbnailModalOpen(false)}
        gig={EDITING_GIGS[2]}
        packages={THUMBNAIL_OPTIONS}
        onSelect={handleAddThumbnail}
      />
    </div>
  )
}
