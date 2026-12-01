import { NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/validators/enquiries";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/config";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email address." },
        { status: 400 }
      );
    }

    const { isConfigured } = getSupabaseEnv();
    if (!isConfigured) {
      return NextResponse.json(
        { success: true, stored: false },
        { status: 201 }
      );
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 500 }
      );
    }

    const { error } = await supabase.from("newsletter_subscribers").insert({
      email: parsed.data.email.toLowerCase(),
      source: parsed.data.source || "footer",
    });

    // Ignore duplicate email gracefully
    if (error && error.code !== "23505") {
      console.error("Newsletter insert error:", error);
      return NextResponse.json(
        { error: "Could not complete subscription." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, stored: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}
