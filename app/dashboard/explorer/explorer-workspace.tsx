"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Market = {
  status: "available" | "unavailable";
  priceUsd: number | null;
  marketCapUsd: number | null;
  fdvUsd: number | null;
  liquidityUsd: number | null;
  volume24hUsd: number | null;
  priceChange24h: number | null;
  pairUrl: string | null;
  source: string;
  message: string;
};

type ExplorerData = {
  checkedAt: string;
  ethereum: {
    name: string;
    network: string;
    chainId: number;
    tokenAddress: string;
    tokenUrl: string;
    transactionUrl: string;
    vestingAddress: string;
    vestingUrl: string;
    totalSupply: string;
    decimals: number;
    sourceVerification: string;
    verificationProvider: string;
    verificationNote: string;
    market: Market;
  };
  bnb: {
    name: string;
    network: string;
    chainId: number;
    deploymentStatus: string;
    tokenAddress: string | null;
    totalSupplyPlanned: string;
    decimals: number;
    sourceVerification: string;
    message: string;
  };
};

function money(value: number | null): string {
  if (value === null) return "Unavailable";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value < 1 ? 8 : 2,
  }).format(value);
}

function compact(value: number | null): string {
  if (value === null) return "Unavailable";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

function VerifiedMark() {
  return (
    <span
      title="Ethereum source code verified"
      aria-label="Ethereum source code verified"
      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-xs font-black text-white shadow-sm shadow-blue-500/30"
    >
      ✓
    </span>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 break-words text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

export function ExplorerWorkspace() {
  const [data, setData] = useState<ExplorerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/balmz/explorer", { cache: "no-store" });
      const payload = await response.json() as ExplorerData & { message?: string };

      if (!response.ok) {
        throw new Error(payload.message || "Explorer data could not be loaded.");
      }

      setData(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Explorer data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <main className="min-h-[100dvh] bg-[#080c14] px-4 py-6 text-slate-100 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/dashboard" className="text-xs text-slate-500 hover:text-white">
              ← Back to dashboard
            </Link>
            <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
              BALMZ Explorer
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Token information and network verification
            </p>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-200 transition hover:border-orange-500/50 disabled:opacity-50"
          >
            {loading ? "Refreshing…" : "↻ Refresh data"}
          </button>
        </div>

        {error ? (
          <p role="alert" className="mt-6 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
            {error}
          </p>
        ) : null}

        {loading && !data ? (
          <p className="mt-8 text-sm text-slate-400">Loading verified token information…</p>
        ) : null}

        {data ? (
          <>
            <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#0d1420] p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/15 text-xl font-bold text-orange-400">
                  B
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white">BALMZ</h2>
                    <VerifiedMark />
                  </div>
                  <p className="text-xs text-slate-400">Ethereum source code verified</p>
                </div>
                <span className="ml-auto rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
                  Ethereum Mainnet · Chain 1
                </span>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Metric label="Price (USD)" value={money(data.ethereum.market.priceUsd)} />
                <Metric label="Market cap" value={money(data.ethereum.market.marketCapUsd)} />
                <Metric label="24h volume" value={compact(data.ethereum.market.volume24hUsd)} />
                <Metric
                  label="24h price change"
                  value={data.ethereum.market.priceChange24h === null
                    ? "Unavailable"
                    : `${data.ethereum.market.priceChange24h.toFixed(2)}%`}
                />
              </div>

              <p className="mt-4 text-xs leading-5 text-slate-400">
                {data.ethereum.market.message}
              </p>

              {data.ethereum.market.fdvUsd !== null ? (
                <p className="mt-2 text-xs text-slate-400">
                  Fully diluted valuation: {money(data.ethereum.market.fdvUsd)}
                </p>
              ) : null}

              <div className="mt-6 space-y-3 border-t border-white/[0.08] pt-5 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Ethereum token contract</p>
                  <p className="mt-1 break-all font-mono text-xs text-slate-200">{data.ethereum.tokenAddress}</p>
                  <a href={data.ethereum.tokenUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-blue-400 hover:underline">
                    View token on Etherscan ↗
                  </a>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-500">Total supply</p>
                    <p className="mt-1 text-slate-200">{data.ethereum.totalSupply} BALMZ</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Decimals</p>
                    <p className="mt-1 text-slate-200">{data.ethereum.decimals}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Source verification</p>
                    <p className="mt-1 text-blue-300">{data.ethereum.verificationProvider} · Exact match</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Reserve vesting contract</p>
                    <a href={data.ethereum.vestingUrl} target="_blank" rel="noreferrer" className="mt-1 block break-all text-xs text-blue-400 hover:underline">
                      {data.ethereum.vestingAddress}
                    </a>
                  </div>
                </div>
                <a href={data.ethereum.transactionUrl} target="_blank" rel="noreferrer" className="inline-block text-xs text-blue-400 hover:underline">
                  View deployment transaction ↗
                </a>
                <p className="text-xs text-slate-500">{data.ethereum.verificationNote}</p>
              </div>
            </section>

            <section className="mt-5 rounded-2xl border border-white/[0.08] bg-[#0d1420] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white">BNB Smart Chain</h2>
                  <p className="mt-1 text-xs text-slate-400">Chain ID 56</p>
                </div>
                <span className="rounded-full border border-amber-400/20 bg-amber-500/10 px-3 py-1 text-xs text-amber-300">
                  Deployment pending
                </span>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <Metric label="Planned total supply" value={`${data.bnb.totalSupplyPlanned} BALMZ`} />
                <Metric label="Decimals" value={String(data.bnb.decimals)} />
                <Metric label="Source verification" value="Pending" />
              </div>
              <p className="mt-4 text-xs leading-5 text-slate-400">{data.bnb.message}</p>
              <p className="mt-2 text-xs text-slate-500">
                No BNB verified badge, contract link, price, or market cap will be displayed until deployment and verification are evidenced.
              </p>
            </section>

            <p className="mt-5 text-xs text-slate-600">
              Market data source: DEX Screener · Last checked: {new Date(data.checkedAt).toLocaleString()}
            </p>
          </>
        ) : null}
      </div>
    </main>
  );
}
