import {spawn} from "node:child_process";
import {createRequire} from "node:module";

const require = createRequire(import.meta.url);
const token = process.env.SANITY_MENU_PREVIEW_TOKEN || process.env.SANITY_AUTH_TOKEN;
if (!token) throw new Error("Set SANITY_MENU_PREVIEW_TOKEN or the local Studio staging token.");
const env = {...process.env, SANITY_MENU_PREVIEW_TOKEN: token, BONN_MENU_PREVIEW: "true",
  CHECKOUT_ORIGIN: "http://localhost:3106"};
delete env.SANITY_AUTH_TOKEN;
const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "dev",
  "--hostname", "localhost", "--port", "3106"], {env, stdio: "inherit"});
server.on("exit", code => {process.exitCode = code ?? 1;});
