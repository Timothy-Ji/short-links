import { useState, type FormEvent } from "react";
import { createLink } from "./api";
import { ShortLink } from "./ShortLink";

export function App() {
  const [shortUrl, setShortUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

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
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setIsSaving(false);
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
    </main>
  );
}
