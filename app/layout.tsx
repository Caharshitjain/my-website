import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    "https://www.fintrexventure.com"
  ),

  title: {
    default:
      "Fintrex Venture – IPO Ratings, Research & Analysis",

    template:
      "%s | Fintrex Venture",
  },

  description:
    "Explore Mainboard and SME IPO research, financial analysis, valuation insights, IPO ratings and structured research methodology with Fintrex Venture.",

  applicationName: "Fintrex Venture",

  authors: [
    {
      name: "Fintrex Venture",
    },
  ],

  creator: "Fintrex Venture",

  publisher: "Fintrex Venture",

  robots: {
    index: false,
    follow: false,

    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        {children}
      </body>
    </html>
  );
}