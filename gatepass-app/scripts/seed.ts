import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import bcrypt from "bcryptjs";
import * as schema from "../src/db/schema";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
  }
  const sql = neon(process.env.DATABASE_URL);
  const db = drizzle(sql, { schema });

  const people = [
    { name: "Gate Officer", email: "security@gatepass.demo", password: "security123", role: "security" as const },
    { name: "Fleet Admin", email: "admin@gatepass.demo", password: "admin123", role: "admin" as const },
    { name: "Chief Executive", email: "ceo@gatepass.demo", password: "ceo123", role: "ceo" as const },
  ];

  console.log("Seeding users…");
  const created: Record<string, string> = {};
  for (const p of people) {
    const passwordHash = await bcrypt.hash(p.password, 10);
    const [row] = await db
      .insert(schema.users)
      .values({ name: p.name, email: p.email, passwordHash, role: p.role })
      .onConflictDoNothing({ target: schema.users.email })
      .returning();
    if (row) created[p.role] = row.id;
    console.log(`  ${p.role.padEnd(9)} ${p.email}  (password: ${p.password})`);
  }

  // Look up ids in case some users already existed from a prior run.
  const allUsers = await db.select().from(schema.users);
  const idFor = (role: string) => allUsers.find((u) => u.role === role)!.id;
  const nameFor = (role: string) => allUsers.find((u) => u.role === role)!.name;

  const hoursAgo = (h: number) => new Date(Date.now() - h * 3600 * 1000);

  console.log("Seeding demo vehicle requests…");
  await db.insert(schema.vehicleRequests).values([
    {
      plate: "KDA 001B",
      model: "Toyota Hilux",
      driver: "Peter Mwangi",
      destination: "Head Office — Nairobi CBD",
      purpose: "Deliver signed contracts to legal team",
      status: "pending",
      requestedById: idFor("admin"),
      requestedByName: nameFor("admin"),
      requestedAt: hoursAgo(0.4),
    },
    {
      plate: "KCE 445T",
      model: "Nissan NV350",
      driver: "Grace Achieng",
      destination: "Mombasa Depot",
      purpose: "Restock spare parts for regional branch",
      status: "approved",
      requestedById: idFor("admin"),
      requestedByName: nameFor("admin"),
      requestedAt: hoursAgo(5),
      approvedById: idFor("ceo"),
      approvedByName: nameFor("ceo"),
      approvedAt: hoursAgo(4.5),
    },
    {
      plate: "KDF 772P",
      model: "Toyota Land Cruiser",
      driver: "Samuel Otieno",
      destination: "Client Site — Westlands",
      purpose: "Executive client meeting transport",
      status: "out",
      requestedById: idFor("admin"),
      requestedByName: nameFor("admin"),
      requestedAt: hoursAgo(9),
      approvedById: idFor("ceo"),
      approvedByName: nameFor("ceo"),
      approvedAt: hoursAgo(8.5),
      gateOutById: idFor("security"),
      gateOutByName: nameFor("security"),
      gateOutAt: hoursAgo(8),
    },
    {
      plate: "KCB 118M",
      model: "Isuzu D-Max",
      driver: "Mary Wambui",
      destination: "Warehouse — Industrial Area",
      purpose: "Routine stock transfer",
      status: "returned",
      requestedById: idFor("admin"),
      requestedByName: nameFor("admin"),
      requestedAt: hoursAgo(30),
      approvedById: idFor("ceo"),
      approvedByName: nameFor("ceo"),
      approvedAt: hoursAgo(29),
      gateOutById: idFor("security"),
      gateOutByName: nameFor("security"),
      gateOutAt: hoursAgo(28),
      gateInById: idFor("security"),
      gateInByName: nameFor("security"),
      gateInAt: hoursAgo(24),
    },
    {
      plate: "KDG 903S",
      model: "Mazda BT-50",
      driver: "John Kimani",
      destination: "Personal errand — town",
      purpose: "Non-business use requested outside policy",
      status: "rejected",
      requestedById: idFor("admin"),
      requestedByName: nameFor("admin"),
      requestedAt: hoursAgo(50),
      rejectedById: idFor("ceo"),
      rejectedByName: nameFor("ceo"),
      rejectedAt: hoursAgo(49),
      rejectReason: "Vehicle pool reserved for business use only",
    },
  ]);

  console.log("Done. Log in with any of the accounts printed above.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
