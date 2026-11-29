import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { CampaignStudioWorkspace } from "./campaign-studio-workspace";

export const dynamic = "force-dynamic";

export default async function CampaignStudioPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  return (
    <main className="min-h-[100dvh] bg-[#080c14] text-slate-100">
      <header className="sticky top-0 z-20 flex min-h-[68px] items-center justify-between gap-3 border-b border-white/[0.07] bg-[#080c14]/95 px-4 backdrop-blur-xl sm:px-8">
        <div>
          <p className="text-sm font-semibold text-white">BALMZ AI · Campaign Studio</p>
          <p className="mt-0.5 text-[10px] text-slate-500">Campaign concepts, channel copy and launch planning</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/dashboard" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white">← Back to Chat</a>
        </div>
      </header>
      <CampaignStudioWorkspace />
    </main>
  );
}
