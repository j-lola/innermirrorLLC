import { useEffect, useState, type FormEvent } from "react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Container, Eyebrow } from "../components/ui";
import { Button } from "../components/Button";
import { Reveal } from "../components/Reveal";
import { applySeo, BASELINE_SEO } from "../lib/seo";

type Status = "idle" | "sending" | "done" | "error";

const inputClass =
  "mt-2 block w-full rounded-xl border border-cream bg-white px-4 py-3.5 text-[15px] text-forest placeholder:text-stone/70 outline-none transition-colors focus:border-gold";
const labelClass = "block text-[12px] font-semibold uppercase tracking-[0.12em] text-sage";

const inside = [
  "A short self-check to see where you are right now — and how far you’ve drifted from your baseline",
  "Reflection prompts to help you spot the patterns you keep repeating",
  "One small, practical step to start coming back to yourself this week",
];

export function BaselineCheckPage() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    applySeo(BASELINE_SEO);
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error || "Something went wrong. Please try again.");
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Navbar />
      <main className="relative overflow-hidden bg-bone pb-24 pt-40 text-forest md:pt-48">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-16 h-72 w-72 rounded-full bg-sage/10 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-16 bottom-24 h-56 w-56 rounded-full bg-gold/10 blur-3xl" />

        <Container className="relative z-10 grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <Reveal>
            <Eyebrow>Free · Inspired by Return To Baseline</Eyebrow>
            <h1 className="mb-6 max-w-[16ch] font-serif text-[clamp(2.5rem,6vw,4.75rem)] font-medium leading-[1.04] tracking-tight">
              Your Free <span className="italic text-gold">Baseline</span> Check
            </h1>
            <p className="mb-8 max-w-[46ch] text-lg leading-relaxed text-stone">
              Before you can change a pattern, you have to see it. This free check helps you pause, look in the inner
              mirror, and notice where you are — so you can find your way back to yourself.
            </p>
            <p className="mb-4 font-display text-xs font-semibold uppercase tracking-[0.14em] text-sage">What’s inside</p>
            <ul className="space-y-3">
              {inside.map((item) => (
                <li key={item} className="flex gap-3 text-[16px] leading-relaxed text-forest/90">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-8 font-display text-[15px] font-semibold text-forest/90">You are who you attract.</p>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-3xl border border-cream bg-white/80 p-7 shadow-[0_30px_60px_-40px_rgba(44,52,42,0.35)] md:p-9">
              {status === "done" ? (
                <div role="status">
                  <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-gold">You’re in</p>
                  <p className="mt-3 font-serif text-[2rem] leading-tight">Check your inbox</p>
                  <p className="mt-4 text-[15px] leading-relaxed text-stone">
                    Your Baseline Check is on its way. If you don’t see it in a few minutes, look in your spam or
                    promotions folder.
                  </p>
                  <div className="mt-8">
                    <Button href="/discovery" variant="primary">
                      Book a free discovery call
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate={false}>
                  <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-gold">Get it free</p>
                  <p className="mt-3 font-serif text-[2rem] leading-tight">Send me the Baseline Check</p>

                  <div className="mt-7 space-y-5">
                    <label className="block">
                      <span className={labelClass}>First name</span>
                      <input name="firstName" type="text" autoComplete="given-name" required className={inputClass} placeholder="Your first name" />
                    </label>
                    <label className="block">
                      <span className={labelClass}>Email</span>
                      <input name="email" type="email" autoComplete="email" required className={inputClass} placeholder="you@example.com" />
                    </label>
                  </div>
                  {/* Hidden from people; catches spam bots */}
                  <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

                  {status === "error" && (
                    <p role="alert" className="mt-5 text-[14px] text-gold-deep">
                      {error}
                    </p>
                  )}

                  <Button type="submit" variant="primary" className="mt-7 w-full" disabled={status === "sending"}>
                    {status === "sending" ? "Sending…" : "Send it to me"}
                  </Button>

                  <p className="mt-5 text-[12.5px] leading-relaxed text-stone">
                    You’ll also get occasional emails from Inner Mirror Coaching. Unsubscribe anytime. See our{" "}
                    <a href="/privacy" className="underline decoration-gold underline-offset-4">
                      privacy policy
                    </a>
                    .
                  </p>
                </form>
              )}
            </div>
          </Reveal>
        </Container>
      </main>
      <Footer />
    </>
  );
}

export default BaselineCheckPage;
