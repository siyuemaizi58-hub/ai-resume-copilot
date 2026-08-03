"use client";

import { usePathname } from "next/navigation";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { ProjectProvider } from "@/lib/project-context";
import Navbar from "@/components/Navbar";
import AnimatedBg from "@/components/AnimatedBg";
import FloatingChat from "@/components/FloatingChat";

const inter = Inter({ subsets: ["latin"] });

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <html lang="zh-CN" className="dark">
      <body className={`${inter.className} antialiased`}>
        <AuthProvider>
          <ProjectProvider>
            {!isHome && <AnimatedBg />}
            <Navbar transparent={isHome} />
            <main className={isHome ? "" : "relative z-10"}>{children}</main>
            <FloatingChat />
          </ProjectProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <LayoutContent>{children}</LayoutContent>;
}
