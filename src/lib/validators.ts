import { z } from "zod";
import { INVESTMENT_CAPACITY, PRODUCT_CATEGORIES } from "@/lib/constants";

const phoneSchema = z
  .string()
  .transform((value) => value.replace(/[\s-]/g, ""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"));

// Hidden honeypot: real users never fill this in. Bots often do.
const honeypotSchema = z.string().max(0).optional().default("");

export const franchiseSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(100),
  phone: phoneSchema,
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(120),
  currentCity: z.string().trim().min(2, "Please enter your current city").max(80),
  preferredLocation: z.string().trim().min(2, "Please enter a preferred location").max(120),
  state: z.string().trim().min(2, "Please enter your state").max(80),
  investmentCapacity: z.enum(INVESTMENT_CAPACITY, { error: "Select an investment range" }),
  businessExperience: z.string().trim().max(1000).optional().default(""),
  ownsCommercialProperty: z.boolean(),
  message: z.string().trim().max(1000).optional().default(""),
  consent: z.literal(true, { error: "Please agree to be contacted to continue" }),
  website: honeypotSchema,
});

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: phoneSchema,
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(120).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().default(""),
  category: z.enum(PRODUCT_CATEGORIES).optional(),
  message: z.string().trim().max(1000).optional().default(""),
  consent: z.literal(true, { error: "Please agree to be contacted to continue" }),
  website: honeypotSchema,
});

export type FranchiseInput = z.infer<typeof franchiseSchema>;
export type EnquiryInput = z.infer<typeof enquirySchema>;
