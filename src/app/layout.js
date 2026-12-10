import "./globals.css";
import Navbar from "@/components/Navbar";
import WorkoutPlayer from "@/components/WorkoutPlayer";
import GlobalModals from "@/components/GlobalModals";
import CoachAssistant from "@/components/CoachAssistant";
import { AuthProvider } from "@/context/AuthContext";
import { FitnessProvider } from "@/context/FitnessContext";
import { Plus_Jakarta_Sans, Archivo, JetBrains_Mono } from "next/font/google";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport = {
  themeColor: "#090b0e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata = {
  metadataBase: new URL("https://forgehim.vercel.app"),
  title: "FORGE HIM — Elite Calisthenics & Bodyweight Architecture",
  description:
    "Master bodyweight leverage, explosive relative strength, and progressive calisthenics skill trees. Precision-engineered for the male physique.",
  applicationName: "FORGE HIM",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "FORGE HIM",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: "/favicon.png",
    apple: "/icons/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    siteName: "FORGE HIM",
    title: "FORGE HIM — Elite Calisthenics & Bodyweight Architecture",
    description:
      "Master bodyweight leverage, explosive relative strength, and progressive calisthenics skill trees. Precision-engineered for the male physique.",
    images: [
      {
        url: "/banners/hero.jpg",
        width: 1200,
        height: 630,
        alt: "FORGE HIM Calisthenics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FORGE HIM — Elite Calisthenics & Bodyweight Architecture",
    description: "Own your bodyweight. Calisthenics first, hybrid always.",
    images: ["/banners/hero.jpg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${archivo.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
      </head>
      <body>
        <AuthProvider>
          <FitnessProvider>
            <Navbar />
            <main>{children}</main>
            <WorkoutPlayer />
            <CoachAssistant />
            <GlobalModals />
          </FitnessProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
