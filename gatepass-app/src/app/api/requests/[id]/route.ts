import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { approveRequest, rejectRequest, gateOutRequest, gateInRequest, getRequest } from "@/lib/requests";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { action, reason } = await req.json();
  const actor = { id: session.user.id, name: session.user.name ?? session.user.role };
  const current = await getRequest(params.id);
  if (!current) return NextResponse.json({ error: "Request not found" }, { status: 404 });

  // Every transition is checked against both the caller's role AND the
  // request's current status — this is the real authorization boundary
  // (the UI hiding buttons is just a convenience, not security).
  if (action === "approve" || action === "reject") {
    if (session.user.role !== "ceo") {
      return NextResponse.json({ error: "Only the CEO can approve or reject moves" }, { status: 403 });
    }
    if (current.status !== "pending") {
      return NextResponse.json({ error: "Request is no longer pending" }, { status: 409 });
    }
    const row =
      action === "approve"
        ? await approveRequest(params.id, actor)
        : await rejectRequest(params.id, actor, reason ?? "");
    return NextResponse.json(row);
  }

  if (action === "gateOut" || action === "gateIn") {
    if (session.user.role !== "security") {
      return NextResponse.json({ error: "Only Security can log gate movement" }, { status: 403 });
    }
    if (action === "gateOut" && current.status !== "approved") {
      return NextResponse.json({ error: "Vehicle is not approved for release" }, { status: 409 });
    }
    if (action === "gateIn" && current.status !== "out") {
      return NextResponse.json({ error: "Vehicle is not currently out" }, { status: 409 });
    }
    const row = action === "gateOut" ? await gateOutRequest(params.id, actor) : await gateInRequest(params.id, actor);
    return NextResponse.json(row);
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
