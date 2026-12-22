import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Trash2, ShoppingBag, ArrowRight, CreditCard } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import type { CartItem } from "@/lib/gameData"

interface CartDrawerProps {
  open: boolean
  onClose: () => void
  cart: CartItem[]
  onRemove: (id: string) => void
  onCheckout: () => void
}

export function CartDrawer({ open, onClose, cart, onRemove, onCheckout }: CartDrawerProps) {
  const total = cart.reduce((s, i) => s + (i.isFree ? 0 : i.price * i.quantity), 0)
  const hasItems = cart.length > 0

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 bottom-0 z-[90] w-full max-w-md flex flex-col"
            style={{
              background: "oklch(0.11 0.008 264)",
              borderLeft: "1px solid oklch(0.9 0.19 196 / 0.2)",
              boxShadow: "-8px 0 40px oklch(0.9 0.19 196 / 0.1)",
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: "1px solid oklch(1 0 0 / 0.06)" }}>
              <div className="flex items-center gap-3">
                <ShoppingBag className="size-5 text-neon-cyan" />
                <h2 className="text-lg font-black tracking-wide">Your Shopping Cart</h2>
              </div>
              <button
                onClick={onClose}
                className="size-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white/[0.06] transition-all"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {!hasItems ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center h-full gap-4 text-center"
                >
                  <div
                    className="size-20 rounded-2xl flex items-center justify-center"
                    style={{ background: "oklch(0.9 0.19 196 / 0.06)", border: "1px solid oklch(0.9 0.19 196 / 0.2)" }}
                  >
                    <ShoppingBag className="size-9 text-neon-cyan/40" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground mb-1">Cart is empty</p>
                    <p className="text-sm text-muted-foreground">Head to the store to find games!</p>
                  </div>
                </motion.div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {cart.map((item) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                        animate={{ opacity: 1, height: "auto", marginBottom: 12 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.2 }}
                        className="rounded-xl p-4 flex items-center gap-4"
                        style={{
                          background: "oklch(1 0 0 / 0.03)",
                          border: `1px solid ${item.accentColor || "oklch(0.9 0.19 196)"}22`,
                        }}
                      >
                        {/* Color swatch */}
                        <div
                          className="size-12 rounded-lg shrink-0"
                          style={{
                            ...(item.gradientStyle ? parseGradient(item.gradientStyle) : { background: "oklch(0.9 0.19 196 / 0.1)" }),
                            border: `1px solid ${item.accentColor || "oklch(0.9 0.19 196)"}44`,
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-foreground truncate">{item.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{item.genre || (item.type === "service" ? "Service" : "Game")}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-black" style={{ color: item.accentColor || "var(--neon-cyan)" }}>
                            ₹{item.price.toFixed(0)}
                          </span>
                          <button
                            onClick={() => onRemove(item.id)}
                            className="size-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-all"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Footer */}
            {hasItems && (
              <div className="px-6 py-5" style={{ borderTop: "1px solid oklch(1 0 0 / 0.06)" }}>
                <div className="space-y-3 mb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal ({cart.length} item{cart.length !== 1 ? "s" : ""})</span>
                    <span className="font-semibold">${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Processing Fee</span>
                    <span className="font-semibold text-neon-cyan">FREE</span>
                  </div>
                  <Separator className="bg-white/[0.06]" />
                  <div className="flex justify-between font-black text-lg">
                    <span>Total</span>
                    <span className="text-neon-cyan">${total.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onClose()
                    onCheckout()
                  }}
                  className="w-full rounded-xl py-4 font-black text-sm tracking-widest uppercase flex items-center justify-center gap-3 transition-all duration-200"
                  style={{
                    background: "linear-gradient(135deg, oklch(0.9 0.19 196 / 0.25), oklch(0.62 0.3 340 / 0.25))",
                    border: "1px solid oklch(0.9 0.19 196 / 0.4)",
                    color: "oklch(0.9 0.19 196)",
                    boxShadow: "0 0 20px oklch(0.9 0.19 196 / 0.15)",
                  }}
                >
                  <CreditCard className="size-5" />
                  Proceed to Pay
                  <ArrowRight className="size-4" />
                </button>

                <p className="text-center text-xs text-muted-foreground mt-3">
                  You will be redirected to UPI payment verification
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function parseGradient(gradientStyle: string): React.CSSProperties {
  const match = gradientStyle.match(/background:\s*(.+)/)
  if (match) return { background: match[1] }
  return {}
}
