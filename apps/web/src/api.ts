export type Link = {
  slug: string;
  url: string;
  createdAt: string;
  clicks: number;
  clicksLast30Days: number;
};

type ListLinksResponse = { links: Link[] };
type CreateLinkResponse = { shortUrl: string };
type ErrorResponse = { error: { code: string; message: string } };

/** Returns all links. Throws with a readable message on failure. */
export async function listLinks(): Promise<Link[]> {
  const response = await fetch("/admin/api/links");
  await throwIfError(response);

  const { links }: ListLinksResponse = await response.json();
  return links;
}

/** Creates a short link and returns its URL. Throws with a readable message on failure. */
export async function createLink(slug: string, url: string): Promise<string> {
  const response = await fetch("/admin/api/links", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug, url }),
  });
  await throwIfError(response);

  const { shortUrl }: CreateLinkResponse = await response.json();
  return shortUrl;
}

/** Deletes a link. Throws with a readable message on failure. */
export async function deleteLink(slug: string): Promise<void> {
  const response = await fetch(`/admin/api/links/${slug}`, { method: "DELETE" });
  await throwIfError(response);
}

async function throwIfError(response: Response): Promise<void> {
  if (response.ok) return;

  const { error }: ErrorResponse = await response.json();
  throw new Error(error.message);
}
