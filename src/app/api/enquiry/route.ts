import { z } from "zod";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { generateApplicationId } from "@/lib/ids";
import { enquirySchema } from "@/lib/validators";
import { CustomerEnquiry } from "@/models/CustomerEnquiry";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: silently accept bot submissions without saving.
  if (typeof body === "object" && body !== null && "website" in body && (body as { website?: string }).website) {
    return NextResponse.json({ success: true }, { status: 201 });
  }

  const parsed = enquirySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the highlighted fields.", fieldErrors: z.flattenError(parsed.error).fieldErrors },
      { status: 422 },
    );
  }

  const data = parsed.data;

  try {
    await connectToDatabase();

    await CustomerEnquiry.create({
      enquiryId: generateApplicationId("EN"),
      name: data.name,
      phone: data.phone,
      email: data.email ?? "",
      city: data.city,
      category: data.category,
      message: data.message,
      consent: { given: true, givenAt: new Date() },
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("[enquiry] submission failed", error);
    return NextResponse.json({ error: "Something went wrong. Please try again shortly." }, { status: 500 });
  }
}
