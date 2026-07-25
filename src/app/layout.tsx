import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { ProjectsProvider } from "@/components/providers/projects-provider";
import { TemplatesProvider } from "@/components/providers/templates-provider";
import { Toaster } from "@/components/ui/toaster";
import { APP_NAME } from "@/lib/constants";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = "https://finflow.studio";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${APP_NAME} — Fictional Fintech Document Generator`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "FinFlow Studio is a premium document generator for creating fictional fintech confirmations, receipts, and invoices — built purely for UI/UX demonstrations, software testing, and education.",
  keywords: [
    "fintech",
    "document generator",
    "UI design",
    "mockups",
    "receipt maker",
    "invoice generator",
    "demo",
    "prototyping",
  ],
  authors: [{ name: "FinFlow Studio" }],
  openGraph: {
    type: "website",
    url: siteUrl,
    title: `${APP_NAME} — Fictional Fintech Document Generator`,
    description:
      "Design beautiful fictional fintech documents in minutes. For demonstrations and education only.",
    siteName: APP_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_NAME}`,
    description:
      "Design beautiful fictional fintech documents in minutes. For demonstrations and education only.",
  },
  robots: { index: true, follow: true },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1020" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <ProjectsProvider>
              <TemplatesProvider>
                {children}
                <Toaster />
              </TemplatesProvider>
            </ProjectsProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
