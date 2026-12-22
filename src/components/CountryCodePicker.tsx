import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, ChevronDown } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

interface CountryCode {
  code: string
  name: string
  flag: string
  dialCode: string
}

const COUNTRIES: CountryCode[] = [
  { code: "IN", name: "India", flag: "🇮🇳", dialCode: "+91" },
  { code: "US", name: "United States", flag: "🇺🇸", dialCode: "+1" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", dialCode: "+44" },
  { code: "CA", name: "Canada", flag: "🇨🇦", dialCode: "+1" },
  { code: "AU", name: "Australia", flag: "🇦🇺", dialCode: "+61" },
  { code: "DE", name: "Germany", flag: "🇩🇪", dialCode: "+49" },
  { code: "FR", name: "France", flag: "🇫🇷", dialCode: "+33" },
  { code: "IT", name: "Italy", flag: "🇮🇹", dialCode: "+39" },
  { code: "ES", name: "Spain", flag: "🇪🇸", dialCode: "+34" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱", dialCode: "+31" },
  { code: "BE", name: "Belgium", flag: "🇧🇪", dialCode: "+32" },
  { code: "CH", name: "Switzerland", flag: "🇨🇭", dialCode: "+41" },
  { code: "SE", name: "Sweden", flag: "🇸🇪", dialCode: "+46" },
  { code: "NO", name: "Norway", flag: "🇳🇴", dialCode: "+47" },
  { code: "DK", name: "Denmark", flag: "🇩🇰", dialCode: "+45" },
  { code: "JP", name: "Japan", flag: "🇯🇵", dialCode: "+81" },
  { code: "CN", name: "China", flag: "🇨🇳", dialCode: "+86" },
  { code: "SG", name: "Singapore", flag: "🇸🇬", dialCode: "+65" },
  { code: "MY", name: "Malaysia", flag: "🇲🇾", dialCode: "+60" },
  { code: "TH", name: "Thailand", flag: "🇹🇭", dialCode: "+66" },
  { code: "PH", name: "Philippines", flag: "🇵🇭", dialCode: "+63" },
  { code: "ID", name: "Indonesia", flag: "🇮🇩", dialCode: "+62" },
  { code: "VN", name: "Vietnam", flag: "🇻🇳", dialCode: "+84" },
  { code: "BR", name: "Brazil", flag: "🇧🇷", dialCode: "+55" },
  { code: "MX", name: "Mexico", flag: "🇲🇽", dialCode: "+52" },
  { code: "AR", name: "Argentina", flag: "🇦🇷", dialCode: "+54" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦", dialCode: "+27" },
  { code: "NZ", name: "New Zealand", flag: "🇳🇿", dialCode: "+64" },
  { code: "KR", name: "South Korea", flag: "🇰🇷", dialCode: "+82" },
  { code: "HK", name: "Hong Kong", flag: "🇭🇰", dialCode: "+852" },
  { code: "AE", name: "United Arab Emirates", flag: "🇦🇪", dialCode: "+971" },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦", dialCode: "+966" },
]

interface CountryCodePickerProps {
  onChange: (formattedNumber: string) => void
  disabled?: boolean
}

export function CountryCodePicker({ onChange, disabled = false }: CountryCodePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [searchTerm, setSearchTerm] = React.useState("")
  const [selectedCountry, setSelectedCountry] = React.useState<CountryCode>(COUNTRIES[0])
  const [phoneNumber, setPhoneNumber] = React.useState("")
  const containerRef = React.useRef<HTMLDivElement>(null)

  const filteredCountries = React.useMemo(() => {
    const term = searchTerm.toLowerCase()
    return COUNTRIES.filter(
      (country) =>
        country.name.toLowerCase().includes(term) ||
        country.dialCode.includes(term) ||
        country.code.toLowerCase().includes(term)
    )
  }, [searchTerm])

  const handleCountrySelect = (country: CountryCode) => {
    setSelectedCountry(country)
    setOpen(false)
    setSearchTerm("")
  }

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "")
    setPhoneNumber(val)
    const formatted = `${selectedCountry.dialCode}${val}`
    onChange(formatted)
  }

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="flex gap-2 items-end">
        {/* Country Code Selector Button */}
        <motion.button
          type="button"
          disabled={disabled}
          onClick={() => setOpen(!open)}
          className="relative px-3 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all whitespace-nowrap shrink-0"
          style={{
            background: disabled ? "oklch(1 0 0 / 0.06)" : "oklch(0.9 0.19 196 / 0.1)",
            border: disabled
              ? "1px solid oklch(1 0 0 / 0.1)"
              : "1px solid oklch(0.9 0.19 196 / 0.3)",
            color: disabled ? "oklch(0.55 0.02 220)" : "oklch(0.9 0.19 196)",
            cursor: disabled ? "not-allowed" : "pointer",
          }}
          whileHover={!disabled ? { scale: 1.02 } : {}}
          whileTap={!disabled ? { scale: 0.98 } : {}}
        >
          <span className="text-lg">{selectedCountry.flag}</span>
          <span>{selectedCountry.dialCode}</span>
          <ChevronDown
            className="size-4"
            style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 200ms" }}
          />
        </motion.button>

        {/* Phone Number Input */}
        <div className="flex-1">
          <input
            type="tel"
            value={phoneNumber}
            onChange={handlePhoneNumberChange}
            placeholder="0000000000"
            disabled={disabled}
            maxLength={15}
            className="w-full rounded-lg px-4 py-2.5 text-sm outline-none font-mono transition-all"
            style={{
              background: disabled ? "oklch(1 0 0 / 0.04)" : "oklch(1 0 0 / 0.04)",
              border:
                phoneNumber.length >= 10
                  ? "1px solid oklch(0.5 0.15 160 / 0.6)"
                  : "1px solid oklch(0.9 0.19 196 / 0.2)",
              color: "var(--foreground)",
              boxShadow: phoneNumber.length >= 10 ? "0 0 12px oklch(0.5 0.15 160 / 0.15)" : "none",
            }}
          />
        </div>
      </div>

      {/* Glassmorphic Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full mt-2 w-72 z-50 rounded-2xl backdrop-blur-lg"
            style={{
              background: "oklch(0.12 0.008 264 / 0.95)",
              border: "1px solid oklch(0.62 0.3 340 / 0.4)",
              boxShadow: "0 8px 32px oklch(0.62 0.3 340 / 0.2), 0 0 20px oklch(0.62 0.3 340 / 0.1)",
            }}
          >
            {/* Search Bar */}
            <div className="sticky top-0 p-3 border-b" style={{ borderColor: "oklch(0.62 0.3 340 / 0.2)" }}>
              <div className="relative flex items-center">
                <Search className="absolute left-3 size-4 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search country or code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none bg-white/5 border border-white/10 focus:border-white/20 transition-all text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </div>

            {/* Country List */}
            <ScrollArea className="h-72">
              <div className="p-2 space-y-1">
                {filteredCountries.length > 0 ? (
                  filteredCountries.map((country) => (
                    <motion.button
                      key={country.code}
                      type="button"
                      onClick={() => handleCountrySelect(country)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all text-left hover:bg-white/10"
                      style={{
                        background:
                          selectedCountry.code === country.code ? "oklch(0.62 0.3 340 / 0.15)" : "transparent",
                        color: "var(--foreground)",
                      }}
                      whileHover={{ x: 4 }}
                    >
                      <span className="text-lg">{country.flag}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm">{country.name}</div>
                        <div className="text-xs text-muted-foreground">{country.dialCode}</div>
                      </div>
                      {selectedCountry.code === country.code && (
                        <div
                          className="size-2 rounded-full"
                          style={{ background: "oklch(0.62 0.3 340)" }}
                        />
                      )}
                    </motion.button>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm">No countries found</div>
                )}
              </div>
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
