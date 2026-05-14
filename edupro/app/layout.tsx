import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Providers from "@/components/layout/providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://edupro.ro"),
  title: {
    default: "EduPro - Înveți mai rapid cu AI | Platforma AI pentru elevi români",
    template: "%s | EduPro",
  },
  description:
    "EduPro este platforma AI pentru elevi și studenți români. Generează rezumate, flashcards, quiz-uri și examene model cu inteligență artificială. Pregătire BAC 2026.",
  keywords: [
    "invatare AI",
    "rezumate AI",
    "pregatire BAC",
    "flashcards",
    "quiz",
    "examene model",
    "tutor AI",
    "liceu Romania",
    "bac 2026",
    "invatare rapida",
    "studiu AI",
    "elevi romani",
  ],
  authors: [{ name: "EduPro" }],
  creator: "EduPro",
  publisher: "EduPro",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "ro_RO",
    url: "https://edupro.ro",
    siteName: "EduPro",
    title: "EduPro - Înveți mai rapid cu AI în limba română",
    description:
      "Platforma AI pentru elevi și studenți români. Rezumate, flashcards, quiz-uri și examene model generate cu AI.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "EduPro - AI Learning Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EduPro - Înveți mai rapid cu AI",
    description: "Platforma AI pentru elevi și studenți români.",
    images: ["/og-image.png"],
    creator: "@edupro_ro",
  },
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png" }],
  },
  manifest: "/site.webmanifest",
  alternates: {
    canonical: "https://edupro.ro",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f1e" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ro" className={`${inter.variable} h-full`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "EduPro",
              url: "https://edupro.ro",
              logo: "https://edupro.ro/logo.png",
              description: "Platforma AI pentru elevi și studenți români",
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer service",
                email: "contact@edupro.ro",
              },
              sameAs: [
                "https://facebook.com/edupro.ro",
                "https://instagram.com/edupro.ro",
                "https://tiktok.com/@edupro.ro",
              ],
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
