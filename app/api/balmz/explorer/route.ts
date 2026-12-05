import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ETH_TOKEN = "0x62c857A4cDEB5b243B35Df2A072C3cC18B5d4f40";
const ETH_TX = "0x3870987a8ad5dbdd4c18ada299ff6f91f11684792e3ada34c1c45fd78467d4e0";
const VESTING = "0xF3B2D104138f5087B1CB3cdc56688cD13994E896";

type Pair = {
  chainId?: string;
  baseToken?: { address?: string };
  priceUsd?: string;
  liquidity?: { usd?: number };
  volume?: { h24?: number };
  priceChange?: { h24?: number };
  marketCap?: number;
  fdv?: number;
  url?: string;
};

function positive(value: unknown): number | null {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

export async function GET(): Promise<NextResponse> {
  const session = await getAuth().api.getSession({ headers: await headers() });

  if (!session) {
    return NextResponse.json(
      { error: "UNAUTHORIZED" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const checkedAt = new Date().toISOString();
  let market = {
    status: "unavailable" as "available" | "unavailable",
    priceUsd: null as number | null,
    marketCapUsd: null as number | null,
    fdvUsd: null as number | null,
    liquidityUsd: null as number | null,
    volume24hUsd: null as number | null,
    priceChange24h: null as number | null,
    pairUrl: null as string | null,
    source: "DEX Screener",
    message: "No verified Ethereum trading pair is currently available.",
  };

  try {
    const response = await fetch(
      `https://api.dexscreener.com/token-pairs/v1/ethereum/${ETH_TOKEN}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
        headers: { Accept: "application/json" },
      },
    );

    if (response.ok) {
      const payload: unknown = await response.json();
      const pairs = Array.isArray(payload) ? payload as Pair[] : [];

      const pair = pairs.find((item) =>
        item.chainId?.toLowerCase() === "ethereum" &&
        item.baseToken?.address?.toLowerCase() === ETH_TOKEN.toLowerCase() &&
        positive(item.priceUsd) !== null &&
        positive(item.liquidity?.usd) !== null
      );

      if (pair) {
        market = {
          status: "available",
          priceUsd: positive(pair.priceUsd),
          marketCapUsd: null,
          fdvUsd: positive(pair.fdv),
          liquidityUsd: positive(pair.liquidity?.usd),
          volume24hUsd: positive(pair.volume?.h24),
          priceChange24h: typeof pair.priceChange?.h24 === "number" &&
            Number.isFinite(pair.priceChange.h24) ? pair.priceChange.h24 : null,
          pairUrl: typeof pair.url === "string" && pair.url.startsWith("https://")
            ? pair.url : null,
          source: "DEX Screener",
          message: "Live pair data found. Market cap remains unavailable until circulating supply is independently confirmed.",
        };
      }
    }
  } catch {
    market.message = "Market data provider is temporarily unavailable. Try refreshing later.";
  }

  return NextResponse.json({
    checkedAt,
    ethereum: {
      name: "BALMZ",
      network: "Ethereum Mainnet",
      chainId: 1,
      tokenAddress: ETH_TOKEN,
      tokenUrl: `https://etherscan.io/token/${ETH_TOKEN}`,
      transactionUrl: `https://etherscan.io/tx/${ETH_TX}`,
      vestingAddress: VESTING,
      vestingUrl: `https://etherscan.io/address/${VESTING}`,
      totalSupply: "11,000,000,000",
      decimals: 18,
      sourceVerification: "Verified",
      verificationProvider: "Sourcify exact match",
      verificationNote: "Source-code verification is not a security audit or endorsement.",
      market,
    },
    bnb: {
      name: "BALMZ",
      network: "BNB Smart Chain",
      chainId: 56,
      deploymentStatus: "Pending",
      tokenAddress: null,
      totalSupplyPlanned: "10,000,000,000",
      decimals: 18,
      sourceVerification: "Pending",
      message: "No deployed BNB contract address has been evidenced yet.",
    },
  }, { headers: { "Cache-Control": "no-store" } });
}
