import { NextResponse } from "next/server";
import { getRazorpay } from "@/lib/razorpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { success: false },
      { status: 404 }
    );
  }

  try {
    const razorpay = getRazorpay();

    await razorpay.orders.all({
      count: 1,
    });

    return NextResponse.json({
      success: true,
      gateway: "Razorpay",
      mode: "test",
      message: "Razorpay API connected successfully",
    });

  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Razorpay API connection failed",
      },
      { status: 500 }
    );
  }
}