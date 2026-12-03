import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // CV PDF generatori (src/lib/cv-pdf.tsx) faqat serverda, bundle qilinmaydi
    serverComponentsExternalPackages: ["@react-pdf/renderer"],
    // PDF shriftlari serverless funksiyaga ham kirishi uchun (ISR qayta yaratishda kerak)
    outputFileTracingIncludes: {
      "/cv/[locale]/Husanbek_Suyunov_CV.pdf": ["./src/assets/fonts/**"],
    },
  },
  async redirects() {
    return [
      // Eski CV manzili (serverless funksiya) -> statik fayl
      {
        source: "/cv/:locale(uz|ru|en)/Husanbek_Suyunov_CV.pdf",
        destination: "/files/cv/:locale/Husanbek_Suyunov_CV.pdf",
        permanent: false,
      },
      // /sertificates kabi xato manzillar — src/middleware.ts da
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "itc-academy.uz", pathname: "/media/**" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "**.telesco.pe" },
    ],
  },
};

export default withNextIntl(nextConfig);
