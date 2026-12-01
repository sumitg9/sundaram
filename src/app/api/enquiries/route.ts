import { NextResponse } from "next/server";
import { baseEnquirySchema } from "@/lib/validators/enquiries";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnv } from "@/lib/supabase/config";

// Simple in-memory rate limiting per IP for spam defense (stateless fallback safe)
const recentSubmissions = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60_000;
  const maxRequests = 8;
  const timestamps = (recentSubmissions.get(ip) ?? []).filter(
    (t) => now - t < windowMs
  );
  if (timestamps.length >= maxRequests) {
    recentSubmissions.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  recentSubmissions.set(ip, timestamps);
  return false;
}

async function notifyAdministrator(payload: {
  reference_code: string;
  enquiry_type: string;
  contact_person: string;
  business_name?: string | null;
  email: string;
  phone: string;
  message: string;
}) {
  const webhookUrl = process.env.ENQUIRY_NOTIFICATION_WEBHOOK_URL;
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "sundaram.enquiry.created",
        ...payload,
        created_at: new Date().toISOString(),
      }),
    });
  } catch (err) {
    console.error("Failed to dispatch enquiry webhook notification:", err);
  }
}

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many enquiry requests. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Silent honeypot check
    if (body?.company_website && String(body.company_website).trim() !== "") {
      return NextResponse.json(
        {
          success: true,
          reference_code: "SND-RECEIVED",
          message: "Thank you. Your enquiry has been received.",
        },
        { status: 201 }
      );
    }

    const parsed = baseEnquirySchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message || "Please check all required fields.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const v = parsed.data;
    const referenceCode = `SND-${new Date().getFullYear()}-${Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase()}`;

    const { isConfigured } = getSupabaseEnv();
    if (!isConfigured) {
      return NextResponse.json(
        {
          success: true,
          stored: false,
          reference_code: referenceCode,
          message:
            "Enquiry validated (configure Supabase environment variables to persist leads in PostgreSQL).",
        },
        { status: 201 }
      );
    }

    const enquiryId = crypto.randomUUID();
    const adminSupabase = createAdminClient();
    const serverSupabase = adminSupabase ?? (await createClient());

    if (!serverSupabase) {
      return NextResponse.json(
        { error: "Database client unavailable." },
        { status: 500 }
      );
    }

    const { error: insertError } = await serverSupabase
      .from("enquiries")
      .insert({
        id: enquiryId,
        reference_code: referenceCode,
        enquiry_type: v.enquiry_type,
        status: "new",
        business_name: v.business_name || null,
        contact_person: v.contact_person,
        email: v.email,
        phone: v.phone,
        city: v.city || null,
        state: v.state || null,
        country: v.country || "India",
        business_type: v.business_type || null,
        interested_categories: v.interested_categories ?? [],
        estimated_order_quantity: v.estimated_order_quantity || null,
        expected_purchase_frequency: v.expected_purchase_frequency || null,
        subject: v.subject || null,
        message: v.message,
        source_page: v.source_page || null,
      });

    if (insertError) {
      console.error("Supabase enquiry insert failed:", insertError);
      return NextResponse.json(
        { error: "Unable to save your enquiry right now. Please try again." },
        { status: 500 }
      );
    }

    if (v.product_name) {
      const { error: prodErr } = await serverSupabase
        .from("enquiry_products")
        .insert({
          enquiry_id: enquiryId,
          product_id: v.product_id || null,
          product_name: v.product_name,
          sku: v.product_sku || null,
          requested_quantity:
            v.requested_quantity || v.estimated_order_quantity || null,
        });
      if (prodErr) {
        console.error("Supabase enquiry_products insert failed:", prodErr);
      }
    }

    await notifyAdministrator({
      reference_code: referenceCode,
      enquiry_type: v.enquiry_type,
      contact_person: v.contact_person,
      business_name: v.business_name,
      email: v.email,
      phone: v.phone,
      message: v.message,
    });

    return NextResponse.json(
      {
        success: true,
        stored: true,
        reference_code: referenceCode,
        message:
          "Thank you for contacting Sundaram. Our trade team will respond shortly.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Enquiry POST error:", error);
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
