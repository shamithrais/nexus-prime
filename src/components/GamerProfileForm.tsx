import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Loader2, CheckCircle2 } from "lucide-react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { supabase } from "@/lib/supabase"
import { playTransmissionBeep, playSuccessChime } from "@/lib/audioUtils"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Separator } from "@/components/ui/separator"
import { CountryCodePicker } from "@/components/CountryCodePicker"

type View = "home" | "store" | "gigs" | "dashboard"

interface GamerProfileFormProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  showToast: (msg: string, variant?: "success" | "error") => void
  onNavigate?: (view: View) => void
}

const formSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  username: z.string().min(3, "Username must be at least 3 characters").regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain letters, numbers, underscores, and hyphens"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^\+\d{1,3}\d{6,14}$/, "Invalid phone number"),
  city: z.string().min(2, "City must be at least 2 characters"),
  state: z.string().min(2, "State must be at least 2 characters"),
  country: z.string().min(2, "Country must be at least 2 characters"),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be 6 digits"),
})

type FormData = z.infer<typeof formSchema>

export function GamerProfileForm({ open, onClose, onSuccess, showToast, onNavigate }: GamerProfileFormProps) {
  const [submitting, setSubmitting] = React.useState(false)

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      username: "",
      email: "",
      phone: "",
      city: "",
      state: "",
      country: "",
      pincode: "",
    },
    mode: "onChange",
  })

  React.useEffect(() => {
    if (!open) {
      form.reset()
    }
  }, [open, form])

  const isFormComplete = form.formState.isValid

  const handleSubmit = async (data: FormData) => {
    setSubmitting(true)
    playTransmissionBeep()

    try {
      // Check for an existing session first
      let { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        // Call the edge function to generate a server-side sign-in token
        // (no email is sent — the token is returned directly and used silently)
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
        const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

        const resp = await fetch(`${supabaseUrl}/functions/v1/auth-create-session`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${supabaseAnonKey}`,
          },
          body: JSON.stringify({ email: data.email.trim().toLowerCase() }),
        })

        const result = await resp.json()

        if (!resp.ok || result.error) {
          showToast(result.error || "Failed to create session. Please try again.", "error")
          setSubmitting(false)
          return
        }

        const { data: verifyData, error: verifyError } = await supabase.auth.verifyOtp({
          email: data.email.trim().toLowerCase(),
          token: result.token,
          type: "email",
        })

        if (verifyError || !verifyData.user) {
          showToast("Failed to authenticate. Please try again.", "error")
          setSubmitting(false)
          return
        }

        user = verifyData.user
      }

      const { error } = await supabase.from("profiles").upsert([
        {
          id: user.id,
          full_name: data.fullName,
          username: data.username,
          email: data.email.trim().toLowerCase(),
          phone: data.phone,
          city: data.city,
          state: data.state,
          country: data.country,
          pincode: data.pincode,
          updated_at: new Date().toISOString(),
        },
      ], { onConflict: "id" })

      if (error) {
        showToast(`Failed to create profile: ${error.message}`, "error")
        return
      }

      playSuccessChime()
      showToast("Profile Synced! Welcome to Nexus Prime.")

      // Redirect to dashboard after a brief delay for animation
      await new Promise(resolve => setTimeout(resolve, 800))
      onSuccess()
      if (onNavigate) onNavigate("dashboard")
      onClose()
    } catch (err) {
      showToast("Failed to create profile. Please try again.", "error")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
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
            className="glass-panel rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative"
            style={{ border: "1px solid oklch(0.9 0.19 196 / 0.3)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              disabled={submitting}
              className="absolute top-4 right-4 z-10 size-10 rounded-full flex items-center justify-center transition-all duration-200"
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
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
              ✕
            </button>

            <div className="p-8">
              {/* Header */}
              <div className="mb-8">
                <div
                  className="size-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{
                    background: "oklch(0.9 0.19 196 / 0.1)",
                    border: "1px solid oklch(0.9 0.19 196 / 0.3)",
                  }}
                >
                  <span className="text-2xl">🎮</span>
                </div>
                <h1 className="text-3xl font-black text-foreground text-center mb-2">NEXUS PROFILE</h1>
                <p className="text-sm text-muted-foreground text-center">Complete your gamer profile to unlock the Indie Forge marketplace</p>
              </div>

              <Separator className="bg-white/[0.06] mb-8" />

              {/* Form */}
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                {/* Full Name & Username Row */}
                <div className="grid grid-cols-2 gap-4">
                  <Controller
                    name="fullName"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="fullName">Full Name</FieldLabel>
                        <Input
                          {...field}
                          id="fullName"
                          placeholder="John Doe"
                          aria-invalid={fieldState.invalid}
                          disabled={submitting}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />

                  <Controller
                    name="username"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="username">Gamer Tag</FieldLabel>
                        <Input
                          {...field}
                          id="username"
                          placeholder="NeonNinja"
                          aria-invalid={fieldState.invalid}
                          disabled={submitting}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </div>

                {/* Email Address */}
                <Controller
                  name="email"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="email">Email Address</FieldLabel>
                      <div className="relative">
                        <Input
                          {...field}
                          id="email"
                          type="email"
                          placeholder="you@example.com"
                          aria-invalid={fieldState.invalid}
                          disabled={submitting}
                          style={{
                            borderColor: fieldState.invalid
                              ? "oklch(0.577 0.245 27.325 / 0.6)"
                              : undefined,
                          }}
                        />
                      </div>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                {/* Phone with Country Code Picker */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    Phone Number
                  </label>
                  <Controller
                    name="phone"
                    control={form.control}
                    render={({ field }) => (
                      <CountryCodePicker
                        onChange={field.onChange}
                        disabled={submitting}
                      />
                    )}
                  />
                </div>

                {/* City, State, Country Row */}
                <div className="grid grid-cols-3 gap-3">
                  <Controller
                    name="city"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="city">City</FieldLabel>
                        <Input
                          {...field}
                          id="city"
                          placeholder="New York"
                          aria-invalid={fieldState.invalid}
                          disabled={submitting}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />

                  <Controller
                    name="state"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="state">State</FieldLabel>
                        <Input
                          {...field}
                          id="state"
                          placeholder="NY"
                          aria-invalid={fieldState.invalid}
                          disabled={submitting}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />

                  <Controller
                    name="country"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="country">Country</FieldLabel>
                        <Input
                          {...field}
                          id="country"
                          placeholder="USA"
                          aria-invalid={fieldState.invalid}
                          disabled={submitting}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </div>

                {/* Pincode */}
                <Controller
                  name="pincode"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="pincode">Postal Code (6 digits)</FieldLabel>
                      <Input
                        {...field}
                        id="pincode"
                        placeholder="123456"
                        maxLength={6}
                        aria-invalid={fieldState.invalid}
                        disabled={submitting}
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Separator className="bg-white/[0.06] my-6" />

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={!isFormComplete || submitting}
                  className="w-full py-4 rounded-xl font-black text-sm tracking-widest uppercase flex items-center justify-center gap-3 transition-all duration-200"
                  style={
                    !isFormComplete || submitting
                      ? {
                          background: "oklch(1 0 0 / 0.06)",
                          border: "1px solid oklch(1 0 0 / 0.08)",
                          color: "oklch(0.55 0.02 220)",
                          cursor: submitting ? "wait" : "not-allowed",
                        }
                      : {
                          background: "linear-gradient(135deg, oklch(0.9 0.19 196 / 0.25), oklch(0.62 0.3 340 / 0.25))",
                          border: "1px solid oklch(0.9 0.19 196 / 0.4)",
                          color: "oklch(0.9 0.19 196)",
                          boxShadow: "0 0 20px oklch(0.9 0.19 196 / 0.15)",
                        }
                  }
                >
                  {submitting ? (
                    <>
                      <Loader2 className="size-5 animate-spin" />
                      Creating Profile...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-5" />
                      CREATE NEXUS PROFILE
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-muted-foreground">
                  Your profile will be securely stored and linked to your account
                </p>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}