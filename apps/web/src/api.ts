type CreateLinkResponse = { shortUrl: string };
type ErrorResponse = { error: { code: string; message: string } };

/** Creates a short link and returns its URL. Throws with a readable message on failure. */
export async function createLink(slug: string, url: string): Promise<string> {
  const response = await fetch("/admin/api/links", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug, url }),
  });

  if (!response.ok) {
    const { error }: ErrorResponse = await response.json();
    throw new Error(error.message);
  }

  const { shortUrl }: CreateLinkResponse = await response.json();
  return shortUrl;
}
