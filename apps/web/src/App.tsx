import { useEffect, useState, type FormEvent } from "react";
import { createLink, deleteLink, listLinks, type Link } from "./api";
import { CopyButton } from "./CopyButton";

const columns = [
  { key: "slug", label: "Slug" },
  { key: "url", label: "URL" },
  { key: "clicksLast30Days", label: "30-day clicks" },
  { key: "clicks", label: "Total clicks" },
] as const;

type SortKey = (typeof columns)[number]["key"];

function sortLinks(links: Link[], key: SortKey, isDescending: boolean): Link[] {
  const direction = isDescending ? -1 : 1;
  return [...links].sort((a, b) => {
    if (a[key] === b[key]) return 0;
    return a[key] < b[key] ? -direction : direction;
  });
}

export function App() {
  const [links, setLinks] = useState<Link[]>([]);
  const [sortKey, setSortKey] = useState<SortKey>("slug");
  const [isDescending, setIsDescending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    listLinks().then(setLinks, showError);
  }, []);

  function showError(error: unknown) {
    setError(error instanceof Error ? error.message : "Something went wrong");
  }

  function handleSort(key: SortKey) {
    const isCount = key === "clicks" || key === "clicksLast30Days";
    setSortKey(key);
    setIsDescending(key === sortKey ? !isDescending : isCount);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    setError(null);
    setIsSaving(true);
    try {
      await createLink(String(data.get("slug")), String(data.get("url")), String(data.get("note")));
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
        <label>
          Note (optional)
          <input name="note" placeholder="What it's for" maxLength={200} autoComplete="off" />
        </label>
        <button disabled={isSaving}>{isSaving ? "Creating…" : "Create link"}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {links.length > 0 && (
        <table>
          <thead>
            <tr>
              {columns.map(({ key, label }) => (
                <th key={key} aria-sort={key !== sortKey ? undefined : isDescending ? "descending" : "ascending"}>
                  <button type="button" onClick={() => handleSort(key)}>
                    {label}
                  </button>
                </th>
              ))}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortLinks(links, sortKey, isDescending).map((link) => (
              <tr key={link.slug}>
                <td>
                  /{link.slug}
                  {link.note && <small>{link.note}</small>}
                </td>
                <td>
                  <a href={link.url} title={link.url}>{link.url}</a>
                </td>
                <td>{link.clicksLast30Days}</td>
                <td>{link.clicks}</td>
                <td>
                  <CopyButton slug={link.slug} />{" "}
                  <button type="button" aria-label={`Delete /${link.slug}`} onClick={() => handleDelete(link.slug)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
