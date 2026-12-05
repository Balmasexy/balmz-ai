import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { ExplorerWorkspace } from "./explorer-workspace";

export const dynamic = "force-dynamic";

export default async function ExplorerPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });

  if (!session) redirect("/sign-in");

  return <ExplorerWorkspace />;
}
