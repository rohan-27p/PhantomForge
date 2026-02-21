import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PhantomForge — AI Co-Founder That Disagrees With You",
  description:
    "Upload your product idea and watch four AI co-founders debate your strategy. Get a complete launch kit: branding, financial model, marketing calendar, competitor roast, and landing page code.",
  keywords: [
    "AI co-founder",
    "startup",
    "solopreneur",
    "product launch",
    "multi-agent AI",
    "PhantomForge",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased" style={{ fontFamily: "'Inter', sans-serif" }}>
        <div className="relative z-10 min-h-screen">{children}</div>
      </body>
    </html>
  );
}
