import { useEffect, useState, type FormEvent } from "react";
import { createLink, deleteLink, listLinks, type Link } from "./api";
import { ShortLink } from "./ShortLink";

export function App() {
  const [links, setLinks] = useState<Link[]>([]);
  const [shortUrl, setShortUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    listLinks().then(setLinks, showError);
  }, []);

  function showError(error: unknown) {
    setError(error instanceof Error ? error.message : "Something went wrong");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    setShortUrl(null);
    setError(null);
    setIsSaving(true);
    try {
      setShortUrl(await createLink(String(data.get("slug")), String(data.get("url"))));
      form.reset();
      setLinks(await listLinks());
    } catch (error) {
      showError(error);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(slug: string) {
    if (!confirm(`Delete /${slug}?`)) return;

    setShortUrl(null);
    setError(null);
    try {
      await deleteLink(slug);
      setLinks(await listLinks());
    } catch (error) {
      showError(error);
    }
  }

  return (
    <main>
      <h1>Short Links</h1>
      <form onSubmit={handleSubmit}>
        <label>
          URL
          <input name="url" type="url" placeholder="https://example.com" required />
        </label>
        <label>
          Slug
          <input name="slug" placeholder="my-link" autoCapitalize="none" autoComplete="off" required />
        </label>
        <button disabled={isSaving}>{isSaving ? "Creating…" : "Create link"}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {shortUrl && <ShortLink key={shortUrl} url={shortUrl} />}
      <ul>
        {links.map((link) => (
          <li key={link.slug}>
            <div>
              /{link.slug} → <a href={link.url}>{link.url}</a>
              <br />
              <small>
                Clicks: {link.clicksLast30Days} in the last 30 days, {link.clicks} total
              </small>
            </div>
            <button type="button" aria-label={`Delete /${link.slug}`} onClick={() => handleDelete(link.slug)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
