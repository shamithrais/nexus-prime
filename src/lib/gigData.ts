
export interface Gig {
  id: string
  title: string
  heading: string
  type: "fixed" | "flexible" | "multi-option"
  basePrice: number
  maxPrice?: number
  software: string[]
  turnaround: string
  revisions: number
  aspect: "9:16" | "16:9" | "1:1"
  details: string[]
  useCases: string[]
  description: string
}

export const EDITING_GIGS: Gig[] = [
  {
    id: "shorts",
    title: "Pro Shorts Editing",
    heading: "Viral Vertical Edits",
    type: "fixed",
    basePrice: 200,
    software: ["CapCut", "Premiere Pro", "After Effects"],
    turnaround: "24-48 Hours",
    revisions: 2,
    aspect: "9:16",
    details: [
      "Fast-paced captions",
      "Motion graphics",
      "Sound design",
      "Color correction",
      "Trending effects"
    ],
    useCases: ["Instagram Reels", "YouTube Shorts", "TikTok"],
    description: "Professional short-form video editing optimized for viral engagement with modern effects and music synchronization."
  },
  {
    id: "longform",
    title: "Long-Form YouTube Masterclass",
    heading: "Story-Driven Long Form",
    type: "multi-option",
    basePrice: 800,
    maxPrice: 2000,
    software: ["Premiere Pro", "After Effects", "DaVinci Resolve"],
    turnaround: "24-48 Hours",
    revisions: 2,
    aspect: "16:9",
    details: [
      "Narrative structure",
      "Cinematic cuts",
      "Color grading",
      "Sound design",
      "Intro/Outro templates"
    ],
    useCases: ["YouTube Videos", "Educational Content", "Documentaries"],
    description: "Premium long-form video editing with storytelling focus. Choose between Basic (<5 mins), Standard (<10 mins), or Cinematic (up to 30 mins) packages."
  },
  {
    id: "thumbnail",
    title: "Thumbnail Design",
    heading: "Click-Magnet Thumbnails",
    type: "multi-option",
    basePrice: 100,
    maxPrice: 250,
    software: ["Photoshop", "Figma", "Canva Pro"],
    turnaround: "24-48 Hours",
    revisions: 2,
    aspect: "1:1",
    details: [
      "High CTR designs",
      "Custom masking",
      "4K export",
      "A/B testing ready",
      "Font optimization"
    ],
    useCases: ["YouTube", "Video Marketing", "Streaming"],
    description: "Eye-catching YouTube thumbnails designed to maximize click-through rates. Choose 1 design (₹100) or 3 designs for A/B testing (₹250)."
  },
  {
    id: "wedding",
    title: "Cinematic Wedding/Event Edits",
    heading: "Grand Cinematic Memories",
    type: "flexible",
    basePrice: 2000,
    maxPrice: 2500,
    software: ["Premiere Pro", "After Effects", "DaVinci Resolve"],
    turnaround: "24-48 Hours",
    revisions: 2,
    aspect: "16:9",
    details: [
      "Color grading",
      "Emotional pacing",
      "Licensed music",
      "4K Cinematic delivery",
      "Drone footage support"
    ],
    useCases: ["Weddings", "Corporate Events", "Product Launches"],
    description: "Premium cinematic editing for your most important moments. Professional color grading, emotional pacing, and licensed music included."
  }
]
