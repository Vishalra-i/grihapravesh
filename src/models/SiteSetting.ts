import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

// Single document, keyed "main".
const siteSettingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "main" },
    heroHeading: { type: String, default: "Transform Your Space.", maxlength: 120 },
    heroDescription: {
      type: String,
      default: "Discover thoughtfully selected tiles, granite and surfaces that bring architecture, beauty and everyday living together.",
      maxlength: 400,
    },
    heroImageUrl: { type: String, default: "", maxlength: 500 },
    contactEmail: { type: String, default: "admin@grihapravesh.site", maxlength: 120 },
    contactPhone: { type: String, default: "+91 6261706968", maxlength: 30 },
    whatsappNumber: { type: String, default: "916261706968", maxlength: 20 },
    website: { type: String, default: "grihapravesh.site", maxlength: 120 },
    instagramUrl: { type: String, default: "", maxlength: 300 },
    facebookUrl: { type: String, default: "", maxlength: 300 },
    footerText: { type: String, default: "", maxlength: 300 },
    seoTitle: { type: String, default: "Griha Pravesh | Surfaces. Elevated.", maxlength: 70 },
    seoDescription: { type: String, default: "Affordable-premium tiles, granite, marble and architectural surfaces.", maxlength: 160 },
    whyItems: {
      type: [{ title: { type: String, maxlength: 80 }, text: { type: String, maxlength: 300 } }],
      default: [
        { title: "Carefully Selected Surfaces", text: "Each surface is chosen for its finish, character and suitability for real spaces." },
        { title: "Quality-Focused Selection", text: "We focus on products that balance design, durability and value." },
        { title: "Expert Customer Assistance", text: "Talk to our team about finishes, sizes and what fits your project." },
        { title: "Convenient Local Showrooms", text: "Visit a showroom near you and see the surfaces in person." },
      ],
    },
    aboutTitle: { type: String, default: "About Griha Pravesh", maxlength: 120 },
    aboutBody: { type: String, default: "", maxlength: 4000 },
    franchiseIntro: {
      type: String,
      default: "Be part of an emerging architectural surfaces retail brand. Griha Pravesh is preparing to expand through franchise opportunities.",
      maxlength: 400,
    },
  },
  { timestamps: true },
);

export type SiteSettingDoc = InferSchemaType<typeof siteSettingSchema>;

export const SiteSetting: Model<SiteSettingDoc> =
  (mongoose.models.SiteSetting as Model<SiteSettingDoc>) || mongoose.model<SiteSettingDoc>("SiteSetting", siteSettingSchema);
