// Zkopíruje statický export (out/) do kořene repa jako /nova-verze/.
import { cpSync, rmSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "../out");
const dest = resolve(here, "../../../nova-verze");
if (!existsSync(out)) throw new Error("Chybí out/ – nejdřív next build");
rmSync(dest, { recursive: true, force: true });
cpSync(out, dest, { recursive: true });
console.log("nova-verze →", dest);
