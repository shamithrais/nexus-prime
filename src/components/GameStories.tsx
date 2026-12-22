import * as React from "react"
import { motion } from "framer-motion"
import { BookOpen, Clock, Tag, User } from "lucide-react"
import { Separator } from "@/components/ui/separator"

import { supabase } from "@/lib/supabase"



export function GameStories() {
  const [stories, setStories] = React.useState<any[]>([])

  React.useEffect(() => {
    supabase
      .from("games")
      .select("id, title, description, price, is_coming_soon, image_keyword, category, cpu, gpu, ram, storage")
      .order("price", { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) {
          const s = (data as any[]).slice(0, 13).map((game, idx) => {
            const cleanDescription = game.description || "A polished gaming experience built for modern players."
            return {
              id: idx + 1,
              title: `${game.title}: A Developer Story of Vision and Craft`,
              author: "NEXUS Development Collective",
              readTime: "4 min read",
              date: new Date().toLocaleDateString(),
              category: game.category ? `${game.category} Spotlight` : "Dev Insight",
              preview: `Discover how ${game.title} delivers bold design, immersive gameplay, and premium polish.`,
              content: `From concept to launch, ${game.title} has been shaped to excite fans of ${game.category || "next-gen adventures"}. ${cleanDescription} This story celebrates the passion, creativity, and technical polish behind one of the store's standout titles.`,
              accentColor: "#00F0FF",
              gradientStyle: "background: linear-gradient(135deg, #050510 0%, #0a0a30 50%, #1a1a60 100%)",
            }
          })
          setStories(s)
        }
      })
  }, [])

  if (stories.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-neon-cyan font-bold">Loading stories...</div>
      </div>
    )
  }

  const STORIES = stories

  return (
    <div className="min-h-screen relative">
      <div className="absolute inset-0 grid-bg pointer-events-none opacity-50" />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 glass-panel neon-border-pink rounded-full px-4 py-2 text-sm text-neon-pink mb-6">
            <BookOpen className="size-4" />
            <span className="font-medium tracking-wide">Dev Diaries & Lore</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tighter mb-4">
            <span className="text-foreground">Game </span>
            <span className="text-neon-pink" style={{ textShadow: "0 0 16px oklch(0.62 0.3 340 / 0.7)" }}>Stories</span>
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg">
            Behind-the-scenes developer diaries, design deep-dives, and the human stories behind your favorite indie games.
          </p>
        </motion.div>

        {/* Featured story */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel rounded-2xl overflow-hidden mb-8"
          style={{ border: `1px solid ${STORIES[0].accentColor}33` }}
        >
          <div className="h-48 relative" style={{ ...(STORIES[0].gradientStyle ? parseGrad(STORIES[0].gradientStyle) : {}) }}>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute top-4 left-4">
              <span
                className="text-[10px] font-bold tracking-widest uppercase px-2 py-1 rounded-md"
                style={{ background: `${STORIES[0].accentColor}22`, color: STORIES[0].accentColor, border: `1px solid ${STORIES[0].accentColor}44` }}
              >
                ✦ Featured — {STORIES[0].category}
              </span>
            </div>
            <div className="absolute bottom-4 left-6 right-6">
              <h2 className="text-2xl font-black text-white">{STORIES[0].title}</h2>
            </div>
          </div>
          <div className="p-6">
            <div className="flex flex-wrap items-center gap-4 mb-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><User className="size-3.5" />{STORIES[0].author}</span>
              <span className="flex items-center gap-1.5"><Clock className="size-3.5" />{STORIES[0].readTime}</span>
              <span className="flex items-center gap-1.5"><Tag className="size-3.5" />{STORIES[0].date}</span>
            </div>
            <p className="text-muted-foreground mb-4 leading-relaxed">{STORIES[0].preview}</p>
            <Separator className="bg-white/[0.06] mb-4" />
            <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-line">{STORIES[0].content}</p>
          </div>
        </motion.div>

        {/* Other stories */}
        <div className="space-y-5">
          {STORIES.slice(1).map((story, i) => (
            <motion.div
              key={story.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
              className="glass-panel rounded-2xl overflow-hidden hover:scale-[1.01] transition-transform cursor-pointer"
              style={{ border: `1px solid ${story.accentColor}22` }}
            >
              <div className="flex flex-col sm:flex-row">
                <div
                  className="h-32 sm:h-auto sm:w-40 shrink-0"
                  style={{ ...(story.gradientStyle ? parseGrad(story.gradientStyle) : {}) }}
                />
                <div className="p-5 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className="text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded"
                      style={{ background: `${story.accentColor}18`, color: story.accentColor }}
                    >
                      {story.category}
                    </span>
                    <span className="text-xs text-muted-foreground">{story.date}</span>
                  </div>
                  <h3 className="text-base font-black text-foreground mb-2 leading-tight">{story.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3 line-clamp-2">{story.preview}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5"><User className="size-3" />{story.author}</span>
                    <span className="flex items-center gap-1.5"><Clock className="size-3" />{story.readTime}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

function parseGrad(gradientStyle: string): React.CSSProperties {
  const match = gradientStyle.match(/background:\s*(.+)/)
  if (match) return { background: match[1] }
  return {}
}
