import type { Metadata } from "next";
import "./globals.css";
import ClientWrapper from "./client-wrapper";

export const metadata: Metadata = {
  title: "CoinBFF - Launch Your Campaign. Make a Difference.",
  description: "CoinBFF is a fundraising platform where anyone can create campaigns and rally their community to support the causes that matter most.",
  keywords: ["fundraising", "campaigns", "charity", "donations", "community", "nonprofit", "crowdfunding"],
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body
        className="antialiased"
      >
        <ClientWrapper>{children}</ClientWrapper>
      </body>
    </html>
  );
}
