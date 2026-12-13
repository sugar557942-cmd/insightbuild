import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: '인사이트빌드',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <script dangerouslySetInnerHTML={{__html: `
          function resolveCompanyLink() {
            if (location.pathname !== '/company' || !location.hash) return;
            const to = {'#services':'/services','#portfolio':'/portfolio','#contact':'/inquiry','#process':'/services#process','#stats':'/portfolio'}[location.hash];
            if (to) location.replace(to);
          }
          resolveCompanyLink();
          addEventListener('hashchange', resolveCompanyLink);`}}/>
      </head>
      <body className={`${outfit.variable} antialiased`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
