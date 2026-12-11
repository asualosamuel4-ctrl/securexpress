import { NextResponse } from "next/server";
import { readShipments } from "@/lib/store";

export async function GET(_request: Request, context: { params: Promise<{ trackingCode: string }> }) {
  const { trackingCode } = await context.params;
  const shipment = (await readShipments()).find(
    (item) => item.trackingCode.toUpperCase() === trackingCode.toUpperCase()
  );
  if (!shipment) return NextResponse.json({ error: "Tracking code not found" }, { status: 404 });
  return NextResponse.json(shipment, { headers: { "Cache-Control": "no-store" } });
}
