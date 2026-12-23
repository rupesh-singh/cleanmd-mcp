export const RAPIDAPI_HOST = "cleanmd-rag-markdown-extractor.p.rapidapi.com";
export const RAPIDAPI_ENDPOINT = `https://${RAPIDAPI_HOST}/v1/extract`;
export const APIMARKET_ENDPOINT =
  "https://prod.api.market/v1/localfirst/cleanmd/v1/extract";

export interface CleanMdRequest {
  url?: string;
  html?: string;
  baseUrl?: string;
  includeLinks?: boolean;
  includeImages?: boolean;
  chunk?: boolean;
  chunkSize?: number;
  chunkOverlap?: number;
}

export interface CleanMdEnv {
  RAPIDAPI_KEY?: string;
  APIMARKET_API_KEY?: string;
  CLEANMD_API_URL?: string;
}

export interface CleanMdMetadata {
  title: string | null;
  author: string | null;
  excerpt: string | null;
  siteName: string | null;
  publishedAt: string | null;
  lang: string | null;
  wordCount: number;
  approxTokens: number;
}

export interface CleanMdChunk {
  index: number;
  heading: string | null;
  content: string;
  chars: number;
  approxTokens: number;
}

export interface CleanMdSuccessResponse {
  ok: true;
  source: "url" | "html";
  finalUrl: string | null;
  upstreamStatus: number | null;
  markdown: string;
  truncated: boolean;
  originalChars: number;
  metadata: CleanMdMetadata;
  chunks?: CleanMdChunk[];
}

export interface CleanMdErrorResponse {
  ok: false;
  errorCode: string;
  message: string;
  upstreamStatus?: number | null;
}

export type CleanMdResponse = CleanMdSuccessResponse | CleanMdErrorResponse;

export function resolveProvider(env: CleanMdEnv): {
  provider: "apimarket" | "rapidapi";
  endpoint: string;
  headers: Record<string, string>;
} {
  const apiMarketKey = env.APIMARKET_API_KEY?.trim();
  const rapidApiKey = env.RAPIDAPI_KEY?.trim();

  if (apiMarketKey) {
    return {
      provider: "apimarket",
      endpoint: env.CLEANMD_API_URL?.trim() || APIMARKET_ENDPOINT,
      headers: {
        "Content-Type": "application/json",
        "x-api-market-key": apiMarketKey,
      },
    };
  }

  if (rapidApiKey) {
    return {
      provider: "rapidapi",
      endpoint: env.CLEANMD_API_URL?.trim() || RAPIDAPI_ENDPOINT,
      headers: {
        "Content-Type": "application/json",
        "X-RapidAPI-Key": rapidApiKey,
        "X-RapidAPI-Host": RAPIDAPI_HOST,
      },
    };
  }

  throw new Error(
    "Missing CleanMD API credentials. Set either RAPIDAPI_KEY (free tier at https://rapidapi.com/rupesh08singh08/api/cleanmd-rag-markdown-extractor) or APIMARKET_API_KEY (at https://api.market)."
  );
}

export async function callCleanMdApi(
  payload: CleanMdRequest,
  env: CleanMdEnv = process.env,
  fetchFn: typeof fetch = fetch
): Promise<CleanMdResponse> {
  const { endpoint, headers } = resolveProvider(env);

  const response = await fetchFn(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  const text = await response.text();
  let parsed: CleanMdResponse;
  try {
    parsed = JSON.parse(text) as CleanMdResponse;
  } catch {
    throw new Error(
      `CleanMD API returned non-JSON response (HTTP ${response.status}): ${text.slice(0, 200)}`
    );
  }

  if (!response.ok) {
    const msg =
      "message" in parsed && parsed.message
        ? parsed.message
        : `HTTP ${response.status}`;
    const code =
      "errorCode" in parsed && parsed.errorCode
        ? parsed.errorCode
        : `HTTP_${response.status}`;
    throw new Error(`CleanMD API error [${code}]: ${msg}`);
  }

  return parsed;
}
