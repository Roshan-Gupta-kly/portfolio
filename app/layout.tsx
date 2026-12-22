import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Roshan Gupta — Data Scientist, Data Engineer & AI/ML Enthusiast",
  description:
    "Futuristic interactive portfolio of Roshan Gupta, focused on Data Science, Data Engineering, and Machine Learning & AI. Turning data into insights and building scalable solutions.",
  keywords: [
    "Roshan Gupta",
    "Data Science",
    "Data Engineering",
    "Machine Learning",
    "AI/ML",
    "Portfolio",
    "Python",
    "SQL",
    "RAG",
  ],
  authors: [{ name: "Roshan Gupta" }],
  openGraph: {
    title: "Roshan Gupta — Data & AI Portfolio",
    description:
      "Turning Data into Insights, Building Scalable Solutions.",
    type: "website",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = window.localStorage.getItem('roshan-portfolio-theme');
    var theme = saved === 'blue' ? 'blue' : 'wine';
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'blue') {
      document.documentElement.style.setProperty('--accent', '#287BFF');
      document.documentElement.style.setProperty('--accent-glow', 'rgba(40, 123, 255, 0.55)');
      document.documentElement.style.setProperty('--accent-soft', 'rgba(40, 123, 255, 0.14)');
    } else {
      document.documentElement.style.setProperty('--accent', '#B3133A');
      document.documentElement.style.setProperty('--accent-glow', 'rgba(179, 19, 58, 0.55)');
      document.documentElement.style.setProperty('--accent-soft', 'rgba(179, 19, 58, 0.14)');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="wine"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[#050505] text-[#F5F2F2] antialiased selection:bg-[var(--accent)] selection:text-[#F5F2F2]">
        {children}
      </body>
    </html>
  );
}
