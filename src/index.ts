#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { callCleanMdApi, type CleanMdResponse } from "./client.js";

const server = new McpServer({
  name: "cleanmd-mcp",
  version: "1.0.0",
});

function formatToolResult(result: CleanMdResponse): {
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
} {
  if (!result.ok) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `CleanMD extraction failed (${result.errorCode}): ${result.message}`,
        },
      ],
    };
  }

  const headerLines = [
    result.metadata.title ? `Title: ${result.metadata.title}` : null,
    result.finalUrl ? `URL: ${result.finalUrl}` : null,
    result.metadata.author ? `Author: ${result.metadata.author}` : null,
    result.metadata.publishedAt
      ? `Published: ${result.metadata.publishedAt}`
      : null,
    `Stats: ${result.metadata.wordCount} words | ~${result.metadata.approxTokens} tokens | truncated=${result.truncated}`,
  ].filter(Boolean);

  const output =
    result.chunks && result.chunks.length > 0
      ? JSON.stringify(result, null, 2)
      : `${headerLines.join("\n")}\n\n---\n\n${result.markdown}`;

  return {
    content: [{ type: "text", text: output }],
  };
}

server.tool(
  "extract_url_to_markdown",
  "Fetch a public web page URL and convert it into clean, LLM-ready Markdown with structured article metadata and optional heading-aware RAG chunking. Strips ads, navbars, and cookie banners. Never silently truncates.",
  {
    url: z.string().url().describe("Public http:// or https:// URL to extract."),
    includeLinks: z
      .boolean()
      .optional()
      .describe("Keep inline Markdown hyperlinks (default: true)."),
    includeImages: z
      .boolean()
      .optional()
      .describe("Keep Markdown image tags (default: false)."),
    chunk: z
      .boolean()
      .optional()
      .describe(
        "Split output into heading-aware RAG chunks with per-chunk token counts (requires PRO/PAYG plan)."
      ),
    chunkSize: z
      .number()
      .int()
      .min(200)
      .max(16000)
      .optional()
      .describe("Target characters per chunk when chunk=true (default: 1500)."),
    chunkOverlap: z
      .number()
      .int()
      .min(0)
      .max(4000)
      .optional()
      .describe("Character overlap between chunks when chunk=true (default: 150)."),
  },
  async (args) => {
    try {
      const result = await callCleanMdApi(args);
      return formatToolResult(result);
    } catch (err) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: err instanceof Error ? err.message : String(err),
          },
        ],
      };
    }
  }
);

server.tool(
  "extract_html_to_markdown",
  "Convert raw HTML into clean, LLM-ready Markdown with structured article metadata and optional heading-aware RAG chunking.",
  {
    html: z.string().min(1).describe("Raw HTML string to clean and convert."),
    baseUrl: z
      .string()
      .url()
      .optional()
      .describe("Optional base URL for resolving relative links and images."),
    includeLinks: z
      .boolean()
      .optional()
      .describe("Keep inline Markdown hyperlinks (default: true)."),
    includeImages: z
      .boolean()
      .optional()
      .describe("Keep Markdown image tags (default: false)."),
    chunk: z
      .boolean()
      .optional()
      .describe(
        "Split output into heading-aware RAG chunks with per-chunk token counts (requires PRO/PAYG plan)."
      ),
    chunkSize: z
      .number()
      .int()
      .min(200)
      .max(16000)
      .optional()
      .describe("Target characters per chunk when chunk=true (default: 1500)."),
    chunkOverlap: z
      .number()
      .int()
      .min(0)
      .max(4000)
      .optional()
      .describe("Character overlap between chunks when chunk=true (default: 150)."),
  },
  async (args) => {
    try {
      const result = await callCleanMdApi(args);
      return formatToolResult(result);
    } catch (err) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: err instanceof Error ? err.message : String(err),
          },
        ],
      };
    }
  }
);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("cleanmd-mcp fatal error:", err);
  process.exit(1);
});
