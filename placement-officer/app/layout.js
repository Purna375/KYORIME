"use client";

import { Inter } from "next/font/google";
import "./globals.css";
import OfficerGuard from "@/components/OfficerGuard";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <title>Placement Officer Portal - Kyorime</title>
      </head>
      <body className={`${inter.className} ${inter.variable}`}>
        <OfficerGuard>
          {children}
        </OfficerGuard>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
        />
      </body>
    </html>
  );
}
