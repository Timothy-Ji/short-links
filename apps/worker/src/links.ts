/** Stores the URL under the slug. Returns false if the slug is already taken. */
export async function createLink(kv: KVNamespace, slug: string, url: string): Promise<boolean> {
  if ((await kv.get(slug)) !== null) return false;

  await kv.put(slug, url);
  return true;
}
