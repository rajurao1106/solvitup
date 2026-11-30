import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ReviewProvider from "@/components/reviews/ReviewProvider";
import Navbar from "@/components/layout/Navbar"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Solvitup",
  description: "Solvitup",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Navbar/>
        <ReviewProvider>{children}</ReviewProvider>
      </body>
    </html>
  );
}