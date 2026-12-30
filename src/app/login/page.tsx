
"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import beadworkImg from "@/assets/product-soapstone.jpg";

export default function LoginPage() {
  const login = useAuth((s) => s.login);
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const u = await login(email, password);
      router.push(u.role === "admin" ? "/admin" : "/");
    } catch {
      setError("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-[80vh] grid lg:grid-cols-2">

      {/* Visual Image Panel */}
      <div className="hidden lg:block relative overflow-hidden bg-foreground order-1">
        <Image
          src={beadworkImg}
          alt="Kenyan handcrafted Maasai beadwork"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />

        {/* Dark overlays */}
        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 h-full flex flex-col justify-end p-12 text-white"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-white/70 mb-6">
            — Welcome back
          </p>

          <h2 className="font-serif-display text-6xl leading-[0.95]">
            Sip the <em>highlands.</em>
            <br />
            Wear the <em>land.</em>
          </h2>

          <p className="mt-6 text-sm text-white/70 max-w-sm leading-relaxed">
            A celebration of Kenyan craftsmanship, culture, and the beauty
            of things made with meaning.
          </p>
        </motion.div>
      </div>

      {/* Login Form Panel */}
      <div className="flex items-center justify-center px-6 py-16 order-2">
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          onSubmit={onSubmit}
          className="w-full max-w-md space-y-6"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground mb-3">
              — Sign in
            </p>

            <h1 className="font-serif-display text-5xl text-foreground">
              Welcome back.
            </h1>

            <p className="mt-3 text-sm text-muted-foreground">
              Sign in to continue exploring Kifaru.
            </p>
          </div>

          <div className="space-y-4">
            <Field
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              required
            />

            <Field
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              required
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="btn-shine w-full inline-flex items-center justify-center gap-3 py-4 bg-foreground text-background rounded-full font-medium disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Sign in
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>

          <p className="text-sm text-muted-foreground text-center">
            New here?{" "}
            <Link
              href="/signup"
              className="link-underline text-foreground font-medium"
            >
              Create an account
            </Link>
          </p>

          <p className="text-xs text-muted-foreground text-center">
            Tip: use any email with "admin" in it to access the admin panel.
          </p>
        </motion.form>
      </div>
    </section>
  );
}

function Field({
  label,
  type = "text",
  value,
  onChange,
  required,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-widest text-muted-foreground">
        {label}
      </span>

      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full bg-transparent border-b border-border focus:border-foreground outline-none py-3 text-foreground transition-colors"
      />
    </label>
  );
}
