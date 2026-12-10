import type { Metadata } from "next";
import "./globals.css";
import FarcasterReady from "@/components/FarcasterReady";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://ticker-court.example.com";

const miniAppEmbed = {
  version: "next",
  imageUrl: `${APP_URL}/og.svg`,
  button: {
    title: "Join the jury",
    action: {
      type: "launch_miniapp",
      name: "Ticker Court",
      url: APP_URL,
      splashImageUrl: `${APP_URL}/icon.svg`,
      splashBackgroundColor: "#05070f",
    },
  },
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: "Ticker Court — Is NVDA cooked?",
  description:
    "A tokenized stock goes on trial every day. Vote Guilty or Set him free, file meme evidence, and let the AI Judge deliver the verdict on Base.",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "Ticker Court — Is NVDA cooked?",
    description: "The market, on trial. The community is the jury.",
    images: ["/og.svg"],
  },
  other: {
    "fc:miniapp": JSON.stringify(miniAppEmbed),
    "fc:frame": JSON.stringify(miniAppEmbed),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <FarcasterReady />
        {children}
      </body>
    </html>
  );
}
