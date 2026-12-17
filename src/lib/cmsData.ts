import { unstable_cache } from "next/cache";
import { readDatabase } from "@shared/db/store";
import type { WebsiteCmsData } from "@shared/types/domain";

export const getCmsData = unstable_cache(
  async (): Promise<WebsiteCmsData> => {
    const db = await readDatabase();
    return db.cms;
  },
  ["lse-website-cms"],
  {
    tags: ["cms", "services", "blogs", "redirects", "calculator", "seo"],
    revalidate: 3600,
  }
);
