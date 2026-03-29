import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import { createClient } from "@supabase/supabase-js";

export const POST = async (req: NextRequest, { params }: { params: Promise<{ category: string }> }) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { category } = await params; // Await params for Next.js 15+
    const body = await req.json();
    const { id, ...data } = body;

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    let result;
    if (id) {
      result = await supabase.from(category).update(data).eq("id", id);
    } else {
      result = await supabase.from(category).insert([data]);
    }

    if (result.error) throw result.error;

    return NextResponse.json({ message: "Content successfully synchronized", data: result.data });
  } catch (error: any) {
    console.error("Supabase Admin Error:", error);
    return NextResponse.json({ 
      message: error.message,
      details: error.details || null,
      hint: error.hint || null,
      code: error.code || null
    }, { status: 500 });
  }
};

export const DELETE = async (req: NextRequest, { params }: { params: Promise<{ category: string }> }) => {
   try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { category } = await params;
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ message: "ID is required" }, { status: 400 });

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { error } = await supabase.from(category).delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
