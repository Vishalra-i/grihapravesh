"use client";

import { useState, FormEvent } from "react";
import { INVESTMENT_CAPACITY, INVESTMENT_CAPACITY_LABELS } from "@/lib/constants";

type FieldErrors = Record<string, string[] | undefined>;

const initialState = {
  fullName: "",
  phone: "",
  email: "",
  currentCity: "",
  preferredLocation: "",
  state: "",
  investmentCapacity: "",
  businessExperience: "",
  ownsCommercialProperty: "",
  message: "",
  consent: false,
  website: "",
};

const inputClass =
  "w-full border border-charcoal/20 bg-white px-4 py-3 text-charcoal outline-none focus:border-gold focus:ring-2 focus:ring-gold/40";

export default function FranchiseForm() {
  const [step, setStep] = useState<1 | 2>(1);
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applicationId, setApplicationId] = useState<string | null>(null);

  function update(field: keyof typeof initialState, value: string | boolean) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  function validateStep(current: 1 | 2): FieldErrors {
    const next: FieldErrors = {};
    if (current === 1) {
      if (values.fullName.trim().length < 2) next.fullName = ["Please enter your full name"];
      if (!/^[6-9]\d{9}$/.test(values.phone.replace(/[\s-]/g, ""))) next.phone = ["Enter a valid 10-digit mobile number"];
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = ["Enter a valid email address"];
      if (values.currentCity.trim().length < 2) next.currentCity = ["Please enter your current city"];
    } else {
      if (values.preferredLocation.trim().length < 2) next.preferredLocation = ["Please enter a preferred location"];
      if (values.state.trim().length < 2) next.state = ["Please enter your state"];
      if (!values.investmentCapacity) next.investmentCapacity = ["Select an investment range"];
      if (values.ownsCommercialProperty === "") next.ownsCommercialProperty = ["Please answer this question"];
      if (!values.consent) next.consent = ["Please agree to be contacted to continue"];
    }
    return next;
  }

  function goNext() {
    const found = validateStep(1);
    setErrors(found);
    if (Object.keys(found).length === 0) setStep(2);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateStep(2);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setServerError("");

    try {
      const response = await fetch("/api/franchise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          ownsCommercialProperty: values.ownsCommercialProperty === "yes",
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setServerError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setApplicationId(data.applicationId ?? "");
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (applicationId !== null) {
    return (
      <div className="border border-gold/40 bg-white p-8">
        <h2 className="font-heading text-2xl font-bold">Thank you for your interest in Griha Pravesh.</h2>
        <p className="mt-4 text-charcoal/80">
          Your franchise enquiry has been successfully received. Our team will contact you when franchise
          opportunities become available.
        </p>
        {applicationId && (
          <p className="mt-6 text-sm">
            Your application ID: <span className="font-semibold text-gold">{applicationId}</span>
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6 bg-white/60 p-6 md:p-8" aria-label="Franchise waiting list">
      <p className="text-sm font-semibold text-charcoal/60">Step {step} of 2</p>

      {/* Honeypot: hidden from people, often filled by bots */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => update("website", e.target.value)} />
        </label>
      </div>

      {step === 1 && (
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Full name" error={errors.fullName?.[0]}>
            <input className={inputClass} value={values.fullName} onChange={(e) => update("fullName", e.target.value)} autoComplete="name" />
          </Field>
          <Field label="Mobile number" error={errors.phone?.[0]}>
            <input className={inputClass} type="tel" inputMode="tel" value={values.phone} onChange={(e) => update("phone", e.target.value)} autoComplete="tel" />
          </Field>
          <Field label="Email address" error={errors.email?.[0]}>
            <input className={inputClass} type="email" value={values.email} onChange={(e) => update("email", e.target.value)} autoComplete="email" />
          </Field>
          <Field label="Current city" error={errors.currentCity?.[0]}>
            <input className={inputClass} value={values.currentCity} onChange={(e) => update("currentCity", e.target.value)} autoComplete="address-level2" />
          </Field>
        </div>
      )}

      {step === 2 && (
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Preferred franchise location" error={errors.preferredLocation?.[0]}>
            <input className={inputClass} value={values.preferredLocation} onChange={(e) => update("preferredLocation", e.target.value)} />
          </Field>
          <Field label="State" error={errors.state?.[0]}>
            <input className={inputClass} value={values.state} onChange={(e) => update("state", e.target.value)} />
          </Field>
          <Field label="Investment capacity" error={errors.investmentCapacity?.[0]}>
            <select className={inputClass} value={values.investmentCapacity} onChange={(e) => update("investmentCapacity", e.target.value)}>
              <option value="">Select a range</option>
              {INVESTMENT_CAPACITY.map((key) => (
                <option key={key} value={key}>
                  {INVESTMENT_CAPACITY_LABELS[key]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Do you own commercial property?" error={errors.ownsCommercialProperty?.[0]}>
            <select className={inputClass} value={values.ownsCommercialProperty} onChange={(e) => update("ownsCommercialProperty", e.target.value)}>
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </Field>
          <div className="md:col-span-2">
            <Field label="Business experience (optional)">
              <textarea className={inputClass} rows={3} value={values.businessExperience} onChange={(e) => update("businessExperience", e.target.value)} />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Additional information (optional)">
              <textarea className={inputClass} rows={3} value={values.message} onChange={(e) => update("message", e.target.value)} />
            </Field>
          </div>
          <div className="md:col-span-2">
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" className="mt-1 accent-gold" checked={values.consent} onChange={(e) => update("consent", e.target.checked)} />
              <span>I agree that Griha Pravesh may contact me about franchise opportunities. I can withdraw this at any time.</span>
            </label>
            {errors.consent?.[0] && <p className="mt-2 text-sm text-red-700">{errors.consent[0]}</p>}
          </div>
        </div>
      )}

      {serverError && <p className="text-sm text-red-700" role="alert">{serverError}</p>}

      <div className="flex items-center justify-between gap-4">
        {step === 2 ? (
          <button type="button" onClick={() => setStep(1)} className="px-4 py-3 text-sm font-semibold text-charcoal/70 hover:text-charcoal">
            Back
          </button>
        ) : (
          <span />
        )}

        {step === 1 ? (
          <button type="button" onClick={goNext} className="bg-charcoal px-6 py-3 font-semibold text-ivory hover:bg-charcoal/85">
            Continue
          </button>
        ) : (
          <button type="submit" disabled={submitting} className="bg-gold px-6 py-3 font-semibold text-charcoal hover:bg-gold/90 disabled:opacity-60">
            {submitting ? "Submitting..." : "Join the Waiting List"}
          </button>
        )}
      </div>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-2 text-sm font-semibold">
      {label}
      {children}
      {error && <span className="text-xs font-normal text-red-700">{error}</span>}
    </label>
  );
}
