import {readMenuHome} from "../lib/menu-data.mjs";
import {homepageDescription, publicMetadata, storefrontStructuredData} from "../lib/storefront-seo.mjs";
import MenuHome from "./MenuHome";
import StoreFooter from "./StoreFooter";

export const revalidate = 0;
export const metadata = publicMetadata({
  title: "EisTaxi Bonn | Eisbecher, Spaghettieis & mehr",
  description: homepageDescription,
  path: "/",
});

export default async function Home() {
  const products = await readMenuHome();
  const structuredData = storefrontStructuredData();
  return <>
    {structuredData && <script type="application/ld+json"
      dangerouslySetInnerHTML={{__html: JSON.stringify(structuredData).replace(/</g, "\\u003c")}}/>}
    <MenuHome products={products} footer={<StoreFooter/>}/>
  </>;
}
