import type { Metadata } from "next";
import { Geist, Geist_Mono, Rowdies } from "next/font/google";
import "./globals.css";
import Layout from "@/app/components/layout/user/Layout";
import { AuthProvider } from "@/context/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const rowdies = Rowdies({
  variable: "--font-rowdies",
  subsets: ["latin"],
  weight: ["400", "700"],
});
export { rowdies };

export const metadata: Metadata = {
  title: "Fuchsia Beats",
  description:
    "Fuchsia Beats - Nền tảng âm nhạc, sự kiện sống động, kết nối nghệ sĩ và người hâm mộ.",
  openGraph: {
    title: "Fuchsia Beats",
    description: "Khám phá sự kiện, album và nghệ sĩ hàng đầu với Fuchsia Beats.",
    url: "https://fuchsiabeats.com",
    siteName: "Fuchsia Beats",
    images: [
      {
        url: "https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/LogoWeb.png",
        width: 1200,
        height: 630,
        alt: "Fuchsia Beats Logo",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fuchsia Beats",
    description: "Khám phá sự kiện, album và nghệ sĩ hàng đầu với Fuchsia Beats.",
    images: ["https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/LogoWeb.png"],
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/LogoWeb.png" type="image/png" sizes="32x32" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${rowdies.variable} antialiased`}
      >
        <AuthProvider>
          <Layout>{children}</Layout>
        </AuthProvider>

      </body>
    </html>
  );
}
