import "./globals.css";

import StoreCart from "./StoreCart";
import {bonnPreview, siteIndexable, siteUrl} from "../lib/site-config.mjs";
import {brandName} from "../lib/storefront-brand.mjs";

export const metadata = {
  metadataBase: siteUrl,
  robots: siteIndexable ? undefined : {index: false, follow: false},
  title: brandName,
};

export default function RootLayout({ children }) {
  return <html lang="de">
    <head><link rel="preconnect" href="https://cdn.sanity.io" /></head>
    <body data-bonn-preview={bonnPreview || undefined}><StoreCart>{children}</StoreCart></body>
  </html>;
}
