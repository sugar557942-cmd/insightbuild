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
  title: "인사이트빌드 | AI·AX, 시장·사업전략, 기술·R&D 컨설팅",
  description:
    "인사이트빌드는 비즈니스 모델 설계, 시장 분석, 실행 전략 컨설팅을 제공하는 전문 기업입니다.",
  icons: "/favicon.ico",
  openGraph: {
    title: "인사이트빌드 | AI·AX, 시장·사업전략, 기술·R&D 컨설팅",
    description:
      "비즈니스 모델 설계, 시장 조사, 실행 전략 컨설팅 전문 기업.",
    url: "https://www.insightbuild.kr",
    siteName: "인사이트빌드 Insightbuild",
    type: "website",
    images: [
      {
        url: "https://www.insightbuild.kr/blueprint/media/shot-01.webp",
        width: 1664,
        height: 936,
      },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "인사이트빌드",
    url: "https://www.insightbuild.kr",
    description:
      "비즈니스 모델 설계, 사업계획서 외주, 시장 분석, 실행 전략 컨설팅을 제공하는 전문 기업입니다.",
    address: {
      "@type": "PostalAddress",
      addressCountry: "KR",
    },
  };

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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${outfit.variable} antialiased`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
