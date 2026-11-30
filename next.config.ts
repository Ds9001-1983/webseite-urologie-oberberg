import type { NextConfig } from "next";
import { site } from "./src/lib/site";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
  },
  // Kurzadressen für gedruckte QR-Codes (Flyer). Bewusst temporär (307), damit
  // Browser das Ziel nicht dauerhaft merken: Ändert Google oder Doctolib den
  // Link, wird nur hier das Ziel getauscht — die gedruckten Codes bleiben gültig.
  async redirects() {
    return [
      {
        // Offizieller Rezensionslink aus dem Google-Unternehmensprofil „Urologie Oberberg“
        source: "/google-bewertung",
        destination: "https://g.page/r/CVYObUq0r3V6EBM/review",
        permanent: false,
      },
      {
        source: "/termin",
        destination: site.doctolibUrl,
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      // noindex auf allen Nebenadressen (*.vercel.app, Previews), nur die Hauptdomain bleibt indexierbar.
      // Next.js verankert den Host-Wert als regulären Ausdruck (^…$), deshalb sind die Punkte escaped.
      {
        source: "/:path*",
        missing: [{ type: "host", value: "www\\.urologie-oberberg\\.de" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
