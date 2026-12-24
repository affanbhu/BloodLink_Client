import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "BloodLink | Connecting Donors, Saving Lives",
    template: "%s | BloodLink",
  },
  description:
    "BloodLink connects blood donors with people in need. Search donors, create blood donation requests, and help save lives through a connected community.",
  applicationName: "BloodLink",
  keywords: [
    "BloodLink",
    "blood donation",
    "blood donors",
    "find blood donors",
    "blood donation requests",
    "save lives",
  ],
  authors: [{ name: "BloodLink Team" }],
  openGraph: {
    title: "BloodLink | Connecting Donors, Saving Lives",
    description:
      "Find blood donors, create donation requests, and make a difference in your community.",
    url: "https://blood-link-client-qxk3.vercel.app",
    siteName: "BloodLink",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
