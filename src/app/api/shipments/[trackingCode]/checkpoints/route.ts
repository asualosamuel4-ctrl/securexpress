import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { readShipments, writeShipments } from "@/lib/store";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-auth";

export async function POST(request: Request, context: { params: Promise<{ trackingCode: string }> }) {
  const cookieStore = await cookies();
  if (!isValidAdminSession(cookieStore.get(ADMIN_SESSION_COOKIE)?.value)) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { trackingCode } = await context.params;
  const body = await request.json();
  if (!String(body.location ?? "").trim() || !String(body.status ?? "").trim()) {
    return NextResponse.json({ error: "Location and status are required" }, { status: 400 });
  }

  const shipments = await readShipments();
  const index = shipments.findIndex((item) => item.trackingCode.toUpperCase() === trackingCode.toUpperCase());
  if (index === -1) return NextResponse.json({ error: "Tracking code not found" }, { status: 404 });

  const checkpoint = {
    id: crypto.randomUUID(),
    location: body.location.trim(),
    status: body.status.trim(),
    note: String(body.note ?? "").trim() || "Package checkpoint updated.",
    timestamp: body.timestamp ? new Date(body.timestamp).toISOString() : new Date().toISOString(),
  };

  shipments[index].status = checkpoint.status;
  shipments[index].checkpoints = [checkpoint, ...shipments[index].checkpoints];
  await writeShipments(shipments);
  return NextResponse.json(shipments[index]);
}
