/**
 * Typed client for the legis-pt-rag API.
 *
 * Base URL is read from NEXT_PUBLIC_API_BASE_URL at build time so the same
 * bundle can target localhost in dev and the Vercel deploy in prod.
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://legis-pt-rag-8p6s.vercel.app";

export type Citation = {
  article_number: string;
  article_title: string;
  diploma: string;
  source_url: string;
};

export type AnswerResponse = {
  question: string;
  answer: string;
  citations: Citation[];
  model: string;
};

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

export async function ask(
  question: string,
  signal?: AbortSignal,
): Promise<AnswerResponse> {
  const resp = await fetch(`${API_BASE_URL}/v1/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
    signal,
  });

  if (!resp.ok) {
    let detail = `Request failed with status ${resp.status}`;
    try {
      const body = (await resp.json()) as { detail?: string };
      if (body.detail) detail = body.detail;
    } catch {
      // ignore parse errors
    }
    throw new ApiError(detail, resp.status);
  }

  return (await resp.json()) as AnswerResponse;
}
