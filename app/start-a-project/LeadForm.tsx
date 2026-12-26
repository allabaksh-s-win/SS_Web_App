"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Script from "next/script";
import { services } from "@/lib/data";

type Status = "idle" | "sending" | "success" | "error";

export default function LeadForm() {
  const searchParams = useSearchParams();
  const preselected = searchParams.get("service") || "";
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Something went wrong. Please try again.");
      setStatus("success");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="rounded-3xl border border-brand-cyan/40 bg-brand-cyan/10 p-8">
        <span className="tick !h-10 !w-10 !text-base" aria-hidden="true">✓</span>
        <h2 className="mt-5 text-2xl font-extrabold text-white">Thank you — enquiry received.</h2>
        <p className="mt-2 leading-relaxed text-mist">
          We will review your project and reply with clear next steps. If it is urgent, message us on
          WhatsApp using the button on this site.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate={false} className="grid gap-5 sm:grid-cols-2">
      {/* Honeypot: hidden from people, catches simple bots. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label className="label" htmlFor="name">Your name *</label>
        <input className="input" id="name" name="name" required autoComplete="name" placeholder="Full name" />
      </div>
      <div>
        <label className="label" htmlFor="company">Company</label>
        <input className="input" id="company" name="company" autoComplete="organization" placeholder="Company name" />
      </div>
      <div>
        <label className="label" htmlFor="email">Email *</label>
        <input className="input" id="email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" />
      </div>
      <div>
        <label className="label" htmlFor="whatsapp">WhatsApp number</label>
        <input className="input" id="whatsapp" name="whatsapp" type="tel" autoComplete="tel" placeholder="+91 ..." />
      </div>
      <div>
        <label className="label" htmlFor="country">Country *</label>
        <input className="input" id="country" name="country" required autoComplete="country-name" placeholder="Your country" />
      </div>
      <div>
        <label className="label" htmlFor="service">Service needed *</label>
        <select className="input" id="service" name="service" required defaultValue={preselected}>
          <option value="" disabled>Select a service</option>
          {services.map((s) => (
            <option key={s.slug} value={s.slug}>{s.title}</option>
          ))}
          <option value="other">Other / not sure yet</option>
        </select>
      </div>
      <div>
        <label className="label" htmlFor="budget">Budget range</label>
        <select className="input" id="budget" name="budget" defaultValue="">
          <option value="">Prefer not to say</option>
          <option value="under-5k">Under $5k</option>
          <option value="5k-15k">$5k – $15k</option>
          <option value="15k-50k">$15k – $50k</option>
          <option value="50k-plus">$50k+</option>
          <option value="monthly-team">Monthly dedicated team</option>
        </select>
      </div>
      <div>
        <label className="label" htmlFor="timeline">Timeline</label>
        <select className="input" id="timeline" name="timeline" defaultValue="">
          <option value="">Flexible</option>
          <option value="asap">As soon as possible</option>
          <option value="1-month">Within 1 month</option>
          <option value="1-3-months">1–3 months</option>
          <option value="planning">Planning ahead</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="message">Tell us about your project *</label>
        <textarea className="input" id="message" name="message" required rows={6} placeholder="What are you building, who is it for, and what does success look like?" />
      </div>

      {turnstileSiteKey ? (
        <div className="sm:col-span-2">
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
          <div className="cf-turnstile" data-sitekey={turnstileSiteKey} />
        </div>
      ) : null}

      {status === "error" ? (
        <p role="alert" className="rounded-2xl border border-red-400/40 bg-red-500/10 p-4 font-semibold text-red-200 sm:col-span-2">
          {error}
        </p>
      ) : null}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "sending"}
          className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {status === "sending" ? "Sending..." : "Send enquiry"}
        </button>
        <p className="mt-4 text-sm text-slate-400">
          We only use your details to reply to this enquiry. No spam, no sharing your data.
        </p>
      </div>
    </form>
  );
}
