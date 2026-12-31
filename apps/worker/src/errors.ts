const ERRORS = {
  invalid_slug: {
    status: 400,
    message: "Slug must be 1-64 letters, numbers, hyphens or underscores",
  },
  reserved_slug: { status: 400, message: "Slug is reserved" },
  invalid_url: { status: 400, message: "A valid http(s) URL is required" },
  invalid_note: { status: 400, message: "Note must be text of up to 200 characters" },
  not_found: { status: 404, message: "Not found" },
  slug_taken: { status: 409, message: "Slug is already taken" },
  internal_error: { status: 500, message: "Something went wrong" },
};

export type ErrorCode = keyof typeof ERRORS;

export function errorResponse(code: ErrorCode): Response {
  const { status, message } = ERRORS[code];
  return Response.json({ error: { code, message } }, { status });
}
