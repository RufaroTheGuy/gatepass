import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { listRequests, createRequest } from "@/lib/requests";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await listRequests();
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Only Administration may create move requests.
  if (session.user.role !== "admin") {
    return NextResponse.json({ error: "Only Administration can create move requests" }, { status: 403 });
  }

  const body = await req.json();
  const { plate, model, driver, destination, purpose } = body;
  if (!plate || !driver || !destination || !purpose) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const row = await createRequest(
    { plate, model, driver, destination, purpose },
    session.user.id,
    session.user.name ?? "Administration"
  );
  return NextResponse.json(row, { status: 201 });
}
