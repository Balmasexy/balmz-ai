import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { getCurrentSubscription } from "@/lib/subscriptions";
import { PluginWorkspace } from "./plugin-workspace";

export const dynamic = "force-dynamic";

export default async function PluginsPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  const subscription = await getCurrentSubscription(session.user.id);
  return <PluginWorkspace planName={subscription?.plan_name ?? null} />;
}
