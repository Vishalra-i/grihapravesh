"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/guards";
import { connectToDatabase } from "@/lib/mongodb";
import { logActivity } from "@/lib/audit";
import { parseDateInput } from "@/lib/utils";
import { ENQUIRY_STATUSES, FRANCHISE_STATUSES } from "@/lib/constants";
import { FranchiseApplication } from "@/models/FranchiseApplication";
import { CustomerEnquiry } from "@/models/CustomerEnquiry";

export type LeadFormState = { error?: string; success?: string } | undefined;

const franchiseUpdateSchema = z.object({
  status: z.enum(FRANCHISE_STATUSES),
  assignedTo: z.string().trim().max(80),
  followUpDate: z.string().max(10),
  note: z.string().trim().max(2000),
});

const enquiryUpdateSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES),
  assignedTo: z.string().trim().max(80),
  followUpDate: z.string().max(10),
  note: z.string().trim().max(2000),
});

function readFields(formData: FormData) {
  return {
    status: String(formData.get("status") ?? ""),
    assignedTo: String(formData.get("assignedTo") ?? ""),
    followUpDate: String(formData.get("followUpDate") ?? ""),
    note: String(formData.get("note") ?? ""),
  };
}

export async function updateFranchiseApplicationAction(
  applicationId: string,
  _previous: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  const admin = await requirePermission("leads:update");

  const parsed = franchiseUpdateSchema.safeParse(readFields(formData));
  if (!parsed.success) return { error: "Check the highlighted values and try again." };

  const { status, assignedTo, followUpDate, note } = parsed.data;

  await connectToDatabase();
  const before = await FranchiseApplication.findOneAndUpdate(
    { applicationId },
    {
      $set: { status, assignedTo, followUpDate: parseDateInput(followUpDate) },
      ...(note ? { $push: { adminNotes: { text: note, author: admin.name } } } : {}),
    },
    { returnDocument: "before" },
  ).lean();

  if (!before) return { error: "This application no longer exists." };

  const changes = [before.status !== status ? `status ${before.status} → ${status}` : "", note ? "added note" : ""]
    .filter(Boolean)
    .join(", ");

  await logActivity({
    adminId: admin.id,
    adminEmail: admin.email,
    action: "franchise_updated",
    target: applicationId,
    details: changes || "assignment or follow-up updated",
  });

  revalidatePath("/admin/franchise-applications");
  revalidatePath(`/admin/franchise-applications/${applicationId}`);
  return { success: "Saved." };
}

export async function updateEnquiryAction(enquiryId: string, _previous: LeadFormState, formData: FormData): Promise<LeadFormState> {
  const admin = await requirePermission("leads:update");

  const parsed = enquiryUpdateSchema.safeParse(readFields(formData));
  if (!parsed.success) return { error: "Check the highlighted values and try again." };

  const { status, assignedTo, followUpDate, note } = parsed.data;

  await connectToDatabase();
  const before = await CustomerEnquiry.findOneAndUpdate(
    { enquiryId },
    {
      $set: { status, assignedTo, followUpDate: parseDateInput(followUpDate) },
      ...(note ? { $push: { adminNotes: { text: note, author: admin.name } } } : {}),
    },
    { returnDocument: "before" },
  ).lean();

  if (!before) return { error: "This enquiry no longer exists." };

  const changes = [before.status !== status ? `status ${before.status} → ${status}` : "", note ? "added note" : ""]
    .filter(Boolean)
    .join(", ");

  await logActivity({
    adminId: admin.id,
    adminEmail: admin.email,
    action: "enquiry_updated",
    target: enquiryId,
    details: changes || "assignment or follow-up updated",
  });

  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${enquiryId}`);
  return { success: "Saved." };
}

export async function deleteFranchiseApplicationAction(applicationId: string): Promise<void> {
  const admin = await requirePermission("leads:delete");

  await connectToDatabase();
  const deleted = await FranchiseApplication.findOneAndDelete({ applicationId }).lean();
  if (deleted) {
    await logActivity({
      adminId: admin.id,
      adminEmail: admin.email,
      action: "franchise_deleted",
      target: applicationId,
      details: `${deleted.fullName}, ${deleted.phone}`,
    });
  }

  redirect("/admin/franchise-applications");
}

export async function deleteEnquiryAction(enquiryId: string): Promise<void> {
  const admin = await requirePermission("leads:delete");

  await connectToDatabase();
  const deleted = await CustomerEnquiry.findOneAndDelete({ enquiryId }).lean();
  if (deleted) {
    await logActivity({
      adminId: admin.id,
      adminEmail: admin.email,
      action: "enquiry_deleted",
      target: enquiryId,
      details: `${deleted.name}, ${deleted.phone}`,
    });
  }

  redirect("/admin/enquiries");
}
