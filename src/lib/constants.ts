export const INVESTMENT_CAPACITY = [
  "below-10-lakh",
  "10-20-lakh",
  "20-40-lakh",
  "40-70-lakh",
  "70-lakh-1-crore",
  "above-1-crore",
] as const;

export const INVESTMENT_CAPACITY_LABELS: Record<(typeof INVESTMENT_CAPACITY)[number], string> = {
  "below-10-lakh": "Below ₹10 lakh",
  "10-20-lakh": "₹10–20 lakh",
  "20-40-lakh": "₹20–40 lakh",
  "40-70-lakh": "₹40–70 lakh",
  "70-lakh-1-crore": "₹70 lakh–₹1 crore",
  "above-1-crore": "Above ₹1 crore",
};

export const FRANCHISE_STATUSES = [
  "New",
  "Contacted",
  "Qualified",
  "Under Discussion",
  "Site Evaluation",
  "Approved",
  "Rejected",
  "On Hold",
] as const;

export const ENQUIRY_STATUSES = ["New", "Contacted", "In Progress", "Converted", "Closed"] as const;

export const PRODUCT_CATEGORIES = [
  "Floor Tiles",
  "Wall Tiles",
  "Vitrified Tiles",
  "Porcelain Tiles",
  "Granite",
  "Marble",
  "Outdoor Surfaces",
  "Premium Surfaces",
  "Not sure yet",
] as const;

// Duplicate franchise applications from the same phone number are blocked for this many days.
export const DUPLICATE_WINDOW_DAYS = 30;
