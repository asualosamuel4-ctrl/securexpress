import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { generateTrackingCode, readShipments, writeShipments, Shipment } from "@/lib/store";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-auth";

async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  return isValidAdminSession(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function GET() {
  if (!await isAdminAuthenticated()) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const shipments = await readShipments();
  return NextResponse.json(shipments.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}

export async function POST(request: Request) {
  if (!await isAdminAuthenticated()) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await request.json();
  const required = ["senderName", "receiverName", "receiverContact", "productDescription", "weight", "originAddress", "destinationAddress"];
  for (const field of required) {
    if (!String(body[field] ?? "").trim()) {
      return NextResponse.json({ error: `${field} is required` }, { status: 400 });
    }
  }

  const shipments = await readShipments();
  let trackingCode = generateTrackingCode();
  while (shipments.some((shipment) => shipment.trackingCode === trackingCode)) {
    trackingCode = generateTrackingCode();
  }

  const now = new Date();
  const delivery = new Date(now);
  delivery.setDate(delivery.getDate() + 5);

  const shipment: Shipment = {
    id: crypto.randomUUID(),
    trackingCode,
    senderName: body.senderName.trim(),
    receiverName: body.receiverName.trim(),
    receiverContact: body.receiverContact.trim(),
    productDescription: body.productDescription.trim(),
    weight: body.weight.trim(),
    originAddress: body.originAddress.trim(),
    destinationAddress: body.destinationAddress.trim(),
    status: "Order Created",
    createdAt: now.toISOString(),
    estimatedDelivery: delivery.toISOString(),
    checkpoints: [{
      id: crypto.randomUUID(),
      location: body.originAddress.trim(),
      status: "Order Created",
      note: "Shipment registered and ready for processing.",
      timestamp: now.toISOString(),
    }],
  };

  await writeShipments([shipment, ...shipments]);
  return NextResponse.json(shipment, { status: 201 });
}
