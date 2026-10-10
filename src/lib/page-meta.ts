import "server-only";
import { getContent } from "./content";
import { pageMetadata } from "./seo";

/** Page metadata with the owner's name pulled from data/profile.json. */
export async function metaFor(title: string, description: string, path: string) {
  const { profile } = await getContent();
  return pageMetadata({ title, description, path, name: profile.name });
}
