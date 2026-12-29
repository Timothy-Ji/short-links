import { errorResponse } from "./errors";
import { createLink, getLink, listLinks } from "./links";
import { isReservedSlug } from "./reserved-slugs";
import { isValidSlug, parseHttpUrl } from "./validation";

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

  const slug = pathname.slice(1);
  if (request.method === "GET" && isValidSlug(slug)) {
    return handleRedirect(slug, env);
  }

  return errorResponse("not_found");
}

async function handleCreateLink(request: Request, env: Env): Promise<Response> {
  const body = await request.json<{ slug?: unknown; url?: unknown } | null>().catch(() => null);

  const slug = body?.slug;
  if (!isValidSlug(slug)) {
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

  const shortUrl = new URL(`/${slug}`, request.url).href;
  return Response.json({ shortUrl }, { status: 201 });
}

async function handleRedirect(slug: string, env: Env): Promise<Response> {
  const url = await getLink(env.SHORT_LINKS, slug);
  return url ? Response.redirect(url, 302) : errorResponse("not_found");
}
