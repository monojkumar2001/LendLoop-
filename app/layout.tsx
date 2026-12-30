import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "LendLoop — Borrow what you need. Lend what you don't.",
  description:
    "A neighborhood tool-lending board with automated workflows. Borrow tools from neighbors, lend what you don't use, and let n8n handle the reminders.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#059669",
          colorForeground: "#0f172a",
          colorMutedForeground: "#64748b",
          colorRing: "#10b981",
          borderRadius: "0.85rem",
          fontFamily:
            "Inter, ui-sans-system, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        },
        elements: {
          card: "shadow-[0_24px_64px_-16px_rgb(11_31_26/0.28)] ring-1 ring-slate-200/80 rounded-3xl",
          formButtonPrimary:
            "bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/25 normal-case font-semibold",
          socialButtonsBlockButton:
            "border-slate-200 hover:bg-slate-50 font-medium",
          formFieldInput:
            "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20 rounded-xl",
          footerActionLink: "text-emerald-700 hover:text-emerald-800 font-semibold",
          headerTitle: "font-extrabold tracking-tight",
        },
      }}
    >
      <html lang="en">
        <body>
          <ConvexClientProvider>
            <Nav>{children}</Nav>
          </ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
