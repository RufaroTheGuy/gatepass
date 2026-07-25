import { db } from "@/db";
import { vehicleRequests, NewVehicleRequest } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export async function listRequests() {
  return db.select().from(vehicleRequests).orderBy(desc(vehicleRequests.requestedAt));
}

export async function createRequest(
  fields: Pick<NewVehicleRequest, "plate" | "model" | "driver" | "destination" | "purpose">,
  requestedById: string,
  requestedByName: string
) {
  const [row] = await db
    .insert(vehicleRequests)
    .values({
      ...fields,
      plate: fields.plate.toUpperCase(),
      status: "pending",
      requestedById,
      requestedByName,
    })
    .returning();
  return row;
}

type Actor = { id: string; name: string };

export async function approveRequest(id: string, actor: Actor) {
  const [row] = await db
    .update(vehicleRequests)
    .set({
      status: "approved",
      approvedById: actor.id,
      approvedByName: actor.name,
      approvedAt: new Date(),
    })
    .where(eq(vehicleRequests.id, id))
    .returning();
  return row;
}

export async function rejectRequest(id: string, actor: Actor, reason: string) {
  const [row] = await db
    .update(vehicleRequests)
    .set({
      status: "rejected",
      rejectedById: actor.id,
      rejectedByName: actor.name,
      rejectedAt: new Date(),
      rejectReason: reason,
    })
    .where(eq(vehicleRequests.id, id))
    .returning();
  return row;
}

export async function gateOutRequest(id: string, actor: Actor) {
  const [row] = await db
    .update(vehicleRequests)
    .set({
      status: "out",
      gateOutById: actor.id,
      gateOutByName: actor.name,
      gateOutAt: new Date(),
    })
    .where(eq(vehicleRequests.id, id))
    .returning();
  return row;
}

export async function gateInRequest(id: string, actor: Actor) {
  const [row] = await db
    .update(vehicleRequests)
    .set({
      status: "returned",
      gateInById: actor.id,
      gateInByName: actor.name,
      gateInAt: new Date(),
    })
    .where(eq(vehicleRequests.id, id))
    .returning();
  return row;
}

export async function getRequest(id: string) {
  const [row] = await db.select().from(vehicleRequests).where(eq(vehicleRequests.id, id)).limit(1);
  return row;
}
