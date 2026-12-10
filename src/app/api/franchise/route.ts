import { z } from "zod";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { DUPLICATE_WINDOW_DAYS } from "@/lib/constants";
import { generateApplicationId } from "@/lib/ids";
import { franchiseSchema } from "@/lib/validators";
import { FranchiseApplication } from "@/models/FranchiseApplication";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = franchiseSchema.safeParse(body);

  if (!parsed.success) {
    // A filled honeypot means a bot. Pretend success so it does not retry.
    const isBot = typeof body === "object" && body !== null && "website" in body && Boolean((body as { website?: string }).website);
    if (isBot) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    return NextResponse.json(
      { error: "Please check the highlighted fields.", fieldErrors: z.flattenError(parsed.error).fieldErrors },
      { status: 422 },
    );
  }

  const data = parsed.data;

  if (data.website) {
    return NextResponse.json({ success: true }, { status: 201 });
  }

  try {
    await connectToDatabase();

    const since = new Date(Date.now() - DUPLICATE_WINDOW_DAYS * 24 * 60 * 60 * 1000);
    const recent = await FranchiseApplication.exists({ phone: data.phone, createdAt: { $gte: since } });

    if (recent) {
      return NextResponse.json(
        { error: "We have already received an application from this number recently. Our team will be in touch." },
        { status: 409 },
      );
    }

    const application = await FranchiseApplication.create({
      applicationId: generateApplicationId("FR"),
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      currentCity: data.currentCity,
      preferredLocation: data.preferredLocation,
      state: data.state,
      investmentCapacity: data.investmentCapacity,
      businessExperience: data.businessExperience,
      ownsCommercialProperty: data.ownsCommercialProperty,
      message: data.message,
      consent: { given: true, givenAt: new Date() },
    });

    return NextResponse.json({ success: true, applicationId: application.applicationId }, { status: 201 });
  } catch (error) {
    console.error("[franchise] submission failed", error);
    return NextResponse.json({ error: "Something went wrong. Please try again shortly." }, { status: 500 });
  }
}
