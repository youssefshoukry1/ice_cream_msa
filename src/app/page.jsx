import {readMenu} from "../lib/menu-preview.mjs";
import MenuHome from "./MenuHome";

export const dynamic = "force-dynamic";

export default async function Home() {
  const {products} = await readMenu();
  return <MenuHome products={products}/>;
}
