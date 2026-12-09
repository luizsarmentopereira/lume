import type { Metadata, Viewport } from "next";
import { Montserrat, Nunito_Sans } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-montserrat",
  display: "swap",
});

const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-nunito-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Lume Cicatrização | Tratamento de feridas e pé diabético",
    template: "%s | Lume Cicatrização",
  },
  description:
    "Clínica especializada no tratamento de feridas e no cuidado do pé diabético. Avaliação com enfermagem especializada em duas unidades.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Lume Cicatrização",
  },
};

export const viewport: Viewport = {
  themeColor: "#17605A",
  width: "device-width",
  initialScale: 1,
};

/**
 * Aplica as preferências do painel de acessibilidade antes da primeira pintura,
 * para a página não "piscar" no tamanho ou contraste errado.
 */
const scriptPreferencias = `(function(){try{var p=JSON.parse(localStorage.getItem('lume-a11y')||'{}');var h=document.documentElement;if(p.tamanho)h.style.setProperty('--tamanho-base',p.tamanho+'%');if(p.contraste)h.dataset.altoContraste='true';if(p.menosAnimacao)h.dataset.menosAnimacao='true';}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${montserrat.variable} ${nunitoSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptPreferencias }} />
      </head>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
