import { cacheLife } from "next/cache";
import { resolveWedding } from "@/engine/lib/dates";
import { wedding } from "./wedding";

/** Resolved wedding (concrete dates). Cached daily so demo mode can roll dates forward. */
export async function getWedding() {
  "use cache";
  cacheLife("days");
  return resolveWedding(wedding, new Date());
}
