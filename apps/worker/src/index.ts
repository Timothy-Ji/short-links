import { recordAudit } from "./audit";
import { errorResponse } from "./errors";
import { createLink, deleteLink, getLink, listLinks } from "./links";
import { isReservedSlug } from "./reserved-slugs";
import { parseHttpUrl, parseSlug } from "./validation";

export default {
  async fetch(request, env): Promise<Response> {
    try {
      return await handleRequest(request, env);
    } catch (error) {
      console.error(error);
      return errorResponse("internal_error");
    }
  },
} satisfies ExportedHandler<Env>;

async function handleRequest(request: Request, env: Env): Promise<Response> {
  const { pathname } = new URL(request.url);

  if (request.method === "GET" && pathname === "/admin/api/links") {
    return Response.json({ links: await listLinks(env.SHORT_LINKS) });
  }

  if (request.method === "POST" && pathname === "/admin/api/links") {
    return handleCreateLink(request, env);
  }

  if (request.method === "DELETE" && pathname.startsWith("/admin/api/links/")) {
    return handleDeleteLink(pathname.slice("/admin/api/links/".length), env);
  }

  const slug = parseSlug(pathname.slice(1));
  if (request.method === "GET" && slug) {
    return handleRedirect(slug, env);
  }

  return errorResponse("not_found");
}

async function handleCreateLink(request: Request, env: Env): Promise<Response> {
  const body = await request.json<{ slug?: unknown; url?: unknown } | null>().catch(() => null);

  const slug = parseSlug(body?.slug);
  if (!slug) {
    return errorResponse("invalid_slug");
  }
  if (isReservedSlug(slug)) {
    return errorResponse("reserved_slug");
  }

  const url = parseHttpUrl(body?.url);
  if (!url) {
    return errorResponse("invalid_url");
  }

  const created = await createLink(env.SHORT_LINKS, slug, url);
  if (!created) {
    return errorResponse("slug_taken");
  }
  await recordAudit(env, "created", slug, url);

  const shortUrl = new URL(`/${slug}`, request.url).href;
  return Response.json({ shortUrl }, { status: 201 });
}

async function handleDeleteLink(rawSlug: string, env: Env): Promise<Response> {
  const slug = parseSlug(rawSlug);
  const url = slug && (await deleteLink(env.SHORT_LINKS, slug));
  if (!url) {
    return errorResponse("not_found");
  }
  await recordAudit(env, "deleted", slug, url);

  return new Response(null, { status: 204 });
}

async function handleRedirect(slug: string, env: Env): Promise<Response> {
  const url = await getLink(env.SHORT_LINKS, slug);
  return url ? Response.redirect(url, 302) : errorResponse("not_found");
}
