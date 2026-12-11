import type { Metadata, Viewport } from "next";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import InstallApp from "@/components/InstallApp";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: "COMPOLI · Community Policing",
  description:
    "A mobile-first community safety platform for reporting incidents and following up securely.",
  applicationName: "COMPOLI",
  icons: {
    icon: [{ url: "/icons/icon.svg", type: "image/svg+xml" }, { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" }],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: "COMPOLI", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#102a43",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <ConvexClientProvider>{children}</ConvexClientProvider>
          <InstallApp />
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
