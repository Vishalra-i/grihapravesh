import { escapeRegex } from "@/lib/utils";

type Params = { q?: string; status?: string; investment?: string };

export function buildFranchiseFilter({ q, status, investment }: Params) {
  const filter: Record<string, unknown> = {};
  const term = q?.trim();
  if (term) {
    const pattern = new RegExp(escapeRegex(term), "i");
    filter.$or = [{ fullName: pattern }, { phone: pattern }, { currentCity: pattern }, { applicationId: pattern }];
  }
  if (status) filter.status = status;
  if (investment) filter.investmentCapacity = investment;
  return filter;
}

export function buildEnquiryFilter({ q, status }: Params) {
  const filter: Record<string, unknown> = {};
  const term = q?.trim();
  if (term) {
    const pattern = new RegExp(escapeRegex(term), "i");
    filter.$or = [{ name: pattern }, { phone: pattern }, { city: pattern }, { enquiryId: pattern }];
  }
  if (status) filter.status = status;
  return filter;
}
