import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import Navbar from "@/components/Navbar";
import AnnouncementBar from "@/components/AnnouncementBar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import "./globals.css";

import Script from "next/script";

export const metadata: Metadata = {
  title: "Xevora Lights | Precision Tactical & Creator Illumination",
  description: "Xevora QuadBeam Pro: a 30W white laser LED creator spotlight with 4 colour modes, telescopic zoom, 20 gobo filters, CRI 96 colour and a 10,000 mAh built-in battery that runs 7+ hours and doubles as a power bank.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png" },
    ],
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="antialiased"
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
// Suppress third-party browser extension errors and unhandled rejections from triggering Next.js dev overlay
window.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;var s=(r&&r.stack)||'';var m=(r&&r.message)||String(r||'');if(s.indexOf('chrome-extension://')!==-1||s.indexOf('moz-extension://')!==-1||m.indexOf('M_ID')!==-1){if(e.stopImmediatePropagation)e.stopImmediatePropagation();if(e.preventDefault)e.preventDefault();}},true);
window.addEventListener('error',function(e){var f=(e&&e.filename)||'';var m=(e&&e.message)||'';if(f.indexOf('chrome-extension://')!==-1||f.indexOf('moz-extension://')!==-1||m.indexOf('M_ID')!==-1){if(e.stopImmediatePropagation)e.stopImmediatePropagation();if(e.preventDefault)e.preventDefault();}},true);

function c(e){if(e&&e.removeAttribute){if(e.hasAttribute('bis_skin_checked'))e.removeAttribute('bis_skin_checked');if(e.hasAttribute('bis_register'))e.removeAttribute('bis_register');}}
var o=new MutationObserver(function(m){for(var i=0;i<m.length;i++){var t=m[i];if(t.type==='attributes'){if(t.attributeName==='bis_skin_checked'||t.attributeName==='bis_register')t.target.removeAttribute(t.attributeName);}else if(t.addedNodes){for(var j=0;j<t.addedNodes.length;j++){var n=t.addedNodes[j];if(n.nodeType===1){c(n);var s=n.querySelectorAll?n.querySelectorAll('[bis_skin_checked],[bis_register]'):[];for(var k=0;k<s.length;k++)c(s[k]);}}}}});
o.observe(document.documentElement,{attributes:true,attributeFilter:['bis_skin_checked','bis_register'],childList:true,subtree:true});
}catch(e){}})();`,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#090a0f] text-slate-100 font-inter flex flex-col"
      >
        <Script
          id="xevora-landing-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var n=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];var r=n&&n.type==='reload';var s=sessionStorage.getItem('xevora_landing_seen')==='true';if(s||r){document.documentElement.classList.add('landing-dismissed');}}catch(e){}})();`,
          }}
        />
        <AnnouncementBar />
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
