import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { getCurrentSubscription } from "@/lib/subscriptions";
import { ClientWorkplace } from "./client-workplace";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const subscription = await getCurrentSubscription(session.user.id);

  return (
    <ClientWorkplace
      userName={session.user.name || "BALMZ AI member"}
      userEmail={session.user.email}
      planName={subscription?.plan_name ?? null}
    />
  );
}
