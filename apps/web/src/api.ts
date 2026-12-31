export type Link = {
  slug: string;
  url: string;
  note: string;
  createdAt: string;
  clicks: number;
  clicksLast30Days: number;
};

type ListLinksResponse = { links: Link[] };
type ErrorResponse = { error: { code: string; message: string } };

/** Returns all links. Throws with a readable message on failure. */
export async function listLinks(): Promise<Link[]> {
  const response = await fetch("/admin/api/links");
  await throwIfError(response);

  const { links }: ListLinksResponse = await response.json();
  return links;
}

/** Creates a short link. Throws with a readable message on failure. */
export async function createLink(slug: string, url: string, note: string): Promise<void> {
  const response = await fetch("/admin/api/links", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug, url, note }),
  });
  await throwIfError(response);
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
