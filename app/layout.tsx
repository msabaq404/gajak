import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import { CartProvider } from "./contexts/CartContext";
import Footer from "../components/Footer";
import SplashProvider from "@/components/SplashProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Gajak",
  description: "The best food products",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex flex-col min-h-screen">
        
        <CartProvider>
          <SplashProvider>
            <Navbar />
            <main className="flex-grow">{children}</main>
            <Footer />
          </SplashProvider>
        </CartProvider>
      </body>
    </html>
  );
}
