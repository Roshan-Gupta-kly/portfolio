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
    var theme = saved === 'wine' ? 'wine' : 'blue';
    var savedSurface = window.localStorage.getItem('roshan-portfolio-surface');
    var surface = savedSurface === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-surface', surface);
    if (theme === 'wine') {
      document.documentElement.style.setProperty('--bg-primary', surface === 'light' ? '#fcf8fa' : '#060204');
      document.documentElement.style.setProperty('--text-primary', surface === 'light' ? '#0b1220' : '#F5F2EE');
      document.documentElement.style.setProperty('--accent', '#660033');
      document.documentElement.style.setProperty('--accent-bright', '#991F5C');
      document.documentElement.style.setProperty('--accent-secondary', '#400020');
      document.documentElement.style.setProperty('--accent-glow', 'rgba(102, 0, 51, 0.72)');
      document.documentElement.style.setProperty('--accent-soft', 'rgba(102, 0, 51, 0.18)');
    } else {
      document.documentElement.style.setProperty('--bg-primary', surface === 'light' ? '#f7f9fc' : '#03060A');
      document.documentElement.style.setProperty('--text-primary', surface === 'light' ? '#0b1220' : '#F5F2EE');
      document.documentElement.style.setProperty('--accent', '#0EA5FF');
      document.documentElement.style.setProperty('--accent-bright', '#38E4FF');
      document.documentElement.style.setProperty('--accent-secondary', '#1D4ED8');
      document.documentElement.style.setProperty('--accent-glow', 'rgba(14, 165, 255, 0.55)');
      document.documentElement.style.setProperty('--accent-soft', 'rgba(14, 165, 255, 0.14)');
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
      data-theme="blue"
      data-surface="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[var(--bg-primary)] text-[#F5F2EE] antialiased selection:bg-[var(--accent)] selection:text-[#F5F2EE] theme-transition">
        {children}
      </body>
    </html>
  );
}
