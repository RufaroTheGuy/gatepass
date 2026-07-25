import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { listRequests } from "@/lib/requests";
import { RequestsClient } from "./RequestsClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const requests = await listRequests();

  return (
    <RequestsClient
      initialRequests={requests}
      user={{ name: session.user.name ?? "", role: session.user.role }}
    />
  );
}
