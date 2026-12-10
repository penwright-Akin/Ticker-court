import { NextResponse } from "next/server";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://ticker-court.example.com";

// Farcaster Mini App manifest.
// accountAssociation is null until Akin signs it for the real deployed domain
// (Warpcast > Settings > Developer > Mini Apps, or the manifest signing tool).
export async function GET() {
  return NextResponse.json({
    accountAssociation: null,
    miniapp: {
      version: "1",
      name: "Ticker Court",
      homeUrl: APP_URL,
      iconUrl: `${APP_URL}/icon.svg`,
      imageUrl: `${APP_URL}/og.svg`,
      splashImageUrl: `${APP_URL}/icon.svg`,
      splashBackgroundColor: "#0052ff",
      subtitle: "The market, on trial",
      description:
        "A tokenized stock goes on trial every day. Vote Guilty or Set him free, file meme evidence, AI Judge verdict on Base.",
      primaryCategory: "games",
      tags: ["base", "stocks", "meme", "court", "jury"],
      tagline: "Is NVDA cooked?",
      ogTitle: "Ticker Court",
      ogDescription: "The community is the jury.",
      ogImageUrl: `${APP_URL}/og.svg`,
    },
  });
}
