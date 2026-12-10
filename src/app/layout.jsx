import "./globals.css";
import SkyCanvas from "@/components/SkyCanvas";

export const metadata = {
  title: "Sky Ignition Labs — Internal Agency CRM",
  description: "Private B2B Agency Pipeline & Outreach Workspace for Sky Ignition Labs.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap"
        />
      </head>
      <body className="bg-black text-white antialiased selection:bg-[#ff4533]/30 selection:text-white">
        <SkyCanvas />
        <div className="relative z-10 min-h-screen">{children}</div>
      </body>
    </html>
  );
}
