# CleanMD MCP Server (`cleanmd-mcp`)

A lightweight **Model Context Protocol (MCP)** server that gives AI agents (**Claude Desktop**, **Cursor**, **VS Code Copilot**, **Windsurf**, **Cline**) clean, noise-free **URL & HTML-to-Markdown extraction** with structured metadata, token estimates, and heading-aware **RAG chunking** powered by [CleanMD API](https://rapidapi.com/rupesh08singh08/api/cleanmd-rag-markdown-extractor).

## Why CleanMD MCP?
- **Zero Boilerplate Noise:** Strips navbars, ads, scripts, and cookie banners using Mozilla Readability + clean ATX Markdown.
- **Never Silently Truncates:** Returns up to **500,000 characters** on paid tiers (25,000 on Free) and always reports `truncated` & `originalChars`.
- **Structured Metadata + Token Counts:** Returns `title`, `author`, `publishedAt`, `lang`, `wordCount`, and `approxTokens`.
- **Heading-Aware RAG Chunking (`PRO` / `PAYG`):** Split long docs along `#` / `##` / `###` boundaries with configurable `chunkSize` and `chunkOverlap`.
- **100% Stateless & Private:** Zero logging or storage of submitted URLs, HTML, or extracted content.

---

## Get a Free API Key (30 Seconds)
Pick either marketplace (both include a **Free tier**):
- **RapidAPI:** [Subscribe Free on RapidAPI](https://rapidapi.com/rupesh08singh08/api/cleanmd-rag-markdown-extractor) → set `RAPIDAPI_KEY`
- **API.market:** [Subscribe Free or PAYG on API.market](https://api.market) (`localfirst/cleanmd`) → set `APIMARKET_API_KEY`

---

## Tools Exposed
1. **`extract_url_to_markdown`** — Fetch any public `http://` / `https://` URL and return clean Markdown, structured metadata, and optional RAG chunks.
2. **`extract_html_to_markdown`** — Convert raw HTML (with optional `baseUrl`) into clean Markdown, metadata, and optional RAG chunks.

---

## Quick Setup

### Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "cleanmd": {
      "command": "npx",
      "args": ["-y", "cleanmd-mcp"],
      "env": {
        "RAPIDAPI_KEY": "your-rapidapi-key"
      }
    }
  }
}
```

### Cursor / VS Code Copilot (`.vscode/mcp.json` or Cursor MCP Settings)
```json
{
  "servers": {
    "cleanmd": {
      "command": "npx",
      "args": ["-y", "cleanmd-mcp"],
      "env": {
        "APIMARKET_API_KEY": "your-apimarket-key"
      }
    }
  }
}
```

### Run From Source
```bash
git clone https://github.com/rupesh-singh/cleanmd-mcp.git
cd cleanmd-mcp
npm install
npm run build
```

---

## Example Prompts
- *"Use CleanMD to read `https://docs.example.com/rag/chunking` and summarize the recommended overlap settings."*
- *"Extract `https://engineering.example.com/post/vector-search` with `chunk: true` and `chunkSize: 1200` for our RAG pipeline."*

## License
MIT
