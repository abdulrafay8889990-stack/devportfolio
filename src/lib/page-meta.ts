import "server-only";
import type { SiteContent } from "./schema";
import { getContent } from "./content";
import { pageMetadata } from "./seo";

/**
 * Page metadata with the owner's name pulled from data/profile.json. The description can be a
 * function of the content, so live numbers (project count, experience) stay current.
 */
export async function metaFor(title: string, description: string | ((content: SiteContent) => string), path: string) {
  const content = await getContent();
  const text = typeof description === "function" ? description(content) : description;
  return pageMetadata({ title, description: text, path, name: content.profile.name, role: content.profile.role });
}
