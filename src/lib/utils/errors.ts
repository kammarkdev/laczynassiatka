export type ApiErrorCode =
  | "invalid_query"
  | "invalid_body"
  | "invalid_submission"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "internal_error";

export function jsonResponse(body: unknown, status = 200, headers?: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...headers,
    },
  });
}

export function errorResponse(code: ApiErrorCode, message: string, status: number): Response {
  return jsonResponse({ error: code, message }, status);
}
