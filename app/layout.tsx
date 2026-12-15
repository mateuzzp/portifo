import type { Metadata } from "next";
import "./globals.css";

const description =
  "Mateus Pires, desenvolvedor full stack em Brasília. 7+ anos construindo produtos web do front ao back — STJD, ANRESF, RachaMais — e agentes de IA em produção.";

export const metadata: Metadata = {
  metadataBase: new URL("https://mateuzzp.com"),
  title: {
    default: "Mateus Pires — Desenvolvedor Full Stack",
    template: "%s — Mateus Pires",
  },
  description,
  keywords: [
    "Mateus Pires",
    "mateuzzp",
    "portfólio",
    "desenvolvedor full stack",
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
    "agentes de IA",
    "Brasília",
  ],
  authors: [{ name: "Mateus Pires" }],
  creator: "Mateus Pires",
  openGraph: {
    title: "Mateus Pires — Desenvolvedor Full Stack",
    description,
    url: "/portfolio",
    siteName: "mateuzzp",
    type: "website",
    locale: "pt_BR",
    images: [{ url: "/portfolio/me.jpg", width: 896, height: 1200, alt: "Mateus Pires" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mateus Pires — Desenvolvedor Full Stack",
    description,
    images: ["/portfolio/me.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
