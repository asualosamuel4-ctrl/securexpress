import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export type Checkpoint = {
  id: string;
  location: string;
  status: string;
  note: string;
  timestamp: string;
};

export type Shipment = {
  id: string;
  trackingCode: string;
  senderName: string;
  receiverName: string;
  receiverContact: string;
  productDescription: string;
  weight: string;
  originAddress: string;
  destinationAddress: string;
  status: string;
  createdAt: string;
  estimatedDelivery: string;
  checkpoints: Checkpoint[];
};

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "shipments.json");

async function ensureStore() {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(dataFile);
  } catch {
    await fs.writeFile(dataFile, "[]", "utf8");
  }
}

export async function readShipments(): Promise<Shipment[]> {
  await ensureStore();
  return JSON.parse(await fs.readFile(dataFile, "utf8"));
}

export async function writeShipments(shipments: Shipment[]) {
  await ensureStore();
  await fs.writeFile(dataFile, JSON.stringify(shipments, null, 2), "utf8");
}

export function generateTrackingCode() {
  const number = crypto.randomInt(100000, 999999);
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `TRK-${number}-${suffix}`;
}
