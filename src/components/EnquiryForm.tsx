"use client";

import { useState, FormEvent } from "react";
import { PRODUCT_CATEGORIES } from "@/lib/constants";

const inputClass =
  "w-full border border-charcoal/20 bg-white px-4 py-3 text-charcoal outline-none focus:border-gold focus:ring-2 focus:ring-gold/40";

export default function EnquiryForm() {
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: String(formData.get("name") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      email: String(formData.get("email") ?? ""),
      city: String(formData.get("city") ?? ""),
      category: String(formData.get("category") ?? "") || undefined,
      message: String(formData.get("message") ?? ""),
      consent: formData.get("consent") === "on",
      website: String(formData.get("website") ?? ""),
    };

    setSubmitting(true);
    setServerError("");
    setErrors({});

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setServerError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setDone(true);
      form.reset();
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="border border-gold/40 bg-white p-8">
        <p className="font-heading text-xl font-bold">Thank you. Our team will be in touch shortly.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5 bg-white p-6 md:grid-cols-2 md:p-8">
      <label className="flex flex-col gap-2 text-sm font-semibold">
        Name
        <input name="name" className={inputClass} autoComplete="name" />
        {errors.name?.[0] && <span className="text-xs font-normal text-red-700">{errors.name[0]}</span>}
      </label>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        Phone
        <input name="phone" type="tel" inputMode="tel" className={inputClass} autoComplete="tel" />
        {errors.phone?.[0] && <span className="text-xs font-normal text-red-700">{errors.phone[0]}</span>}
      </label>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        Email (optional)
        <input name="email" type="email" className={inputClass} autoComplete="email" />
        {errors.email?.[0] && <span className="text-xs font-normal text-red-700">{errors.email[0]}</span>}
      </label>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        City
        <input name="city" className={inputClass} autoComplete="address-level2" />
      </label>

      <label className="flex flex-col gap-2 text-sm font-semibold md:col-span-2">
        Interested in
        <select name="category" className={inputClass} defaultValue="">
          <option value="">Select a category</option>
          {PRODUCT_CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-2 text-sm font-semibold md:col-span-2">
        Message
        <textarea name="message" rows={4} maxLength={1000} className={inputClass} />
      </label>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="flex items-start gap-3 text-sm md:col-span-2">
        <input name="consent" type="checkbox" className="mt-1 accent-gold" />
        <span>I agree that Griha Pravesh may contact me about my enquiry.</span>
      </label>
      {errors.consent?.[0] && <p className="text-sm text-red-700 md:col-span-2">{errors.consent[0]}</p>}

      {serverError && (
        <p className="text-sm text-red-700 md:col-span-2" role="alert">
          {serverError}
        </p>
      )}

      <div className="md:col-span-2">
        <button type="submit" disabled={submitting} className="bg-charcoal px-6 py-3 font-semibold text-ivory hover:bg-charcoal/85 disabled:opacity-60">
          {submitting ? "Sending..." : "Send Enquiry"}
        </button>
      </div>
    </form>
  );
}
