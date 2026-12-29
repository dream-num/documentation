# Univer Office SDK Documentation

This is the official documentation site for Univer Office SDK, which includes Web SDK, Server SDK, and AI SDK, built with [Next.js](https://nextjs.org/), Fumadocs headless content tooling, and project-owned UI.

## Prerequisites

- [Node.js](https://nodejs.org/) >= 22.18
- [pnpm](https://pnpm.io/) >= 12

## Local Development

Install dependencies:

```bash
pnpm install
```

Start the development server:

```bash
pnpm dev
```

The site will be available at `http://localhost:3030`. For embedded editor demos that require a client license locally, copy `.env.example` to `.env.local` and set `UNIVER_LICENSE`. Use a browser license because this value is included in the client bundle.

Build for production:

```bash
pnpm build
```

The Icons preview, MCP endpoint, and downloadable metadata use `public/assets/icons/catalog.json`. To refresh it from a matching `univer-icons` checkout, run `node scripts/sync-icons-catalog.mjs ../univer-icons`. The sync checks that the source and installed package versions match and that every exported icon is covered. Production builds use the committed catalog.

The read-only Icons MCP runs at `/mcp/icons` in the existing Next.js Node server. It exposes `search_icons` and `get_icon` over Streamable HTTP without a model API key or separate process. Its Host/Origin allowlist covers `docs.univer.ai` and loopback hosts; update `app/mcp/icons/route.ts` when deploying under another hostname.

## Showcase

Showcase source, assets, tests and build tooling live in the sibling `../office.univer.ai` Vite project. Run `pnpm dev` there, then set `NEXT_PUBLIC_SHOWCASES_ORIGIN=http://localhost:5180` here. Production example links and embedded previews default to `https://office.univer.ai`. Set `NEXT_PUBLIC_SHOWCASES_ORIGIN` in `.env.local` to override that address for local development.

## Project Structure

```
├── app/              # Next.js application routes and layouts
├── components/       # React components for the documentation site
├── content/          # Documentation content (MDX)
│   ├── blog/         # Blog posts
│   ├── docs/         # Office SDK overview, getting started, features, and examples (/docs)
│   ├── guides/       # Web SDK: editors, product features, and Icons (/guides)
│   ├── server/       # Server SDK: collaboration and server-side file exchange (/server)
│   ├── ai/           # AI SDK: agent operations, CLI, and Worktree (/ai)
│   └── reference/    # API reference
├── examples/         # Framework integration examples (React, Vue, Angular, Astro)
├── lib/              # Utility libraries
├── public/           # Static assets
└── scripts/          # Build and automation scripts
```

Product import/export feature guides stay in `content/guides/<product>/features`; server conversion, storage, and integration guides live in `content/server/import-export`.

## Contributing

We welcome contributions to the documentation. Please ensure your changes follow the existing style and conventions. Run `pnpm lint` and `pnpm typecheck` before submitting.

Office SDK pages in `content/docs` are maintained in all eight site languages. Keep translated feature catalogs aligned with the English source, including category order, support states, open-source flags, links, and chart previews. Preserve SDK/API identifiers and existing fragment links when translating.

For notices in MDX, use an `@amamo/mdx` container. Start with `:::note`, `:::info`, `:::warning`, or `:::error` and an optional title on the same line. Close the block with `:::` on its own line. Leave a blank line after a list so the closing fence stays outside the last list item.

Use `:::details` with a localized summary for optional instructions and long tables. Keep required steps and warnings visible. For an existing fragment link, keep its ID on a wrapper around the container.

- Define abbreviations used in the page with `*[OT]: Operational Transformation`. Translate the explanation for each locale.
- For a glossary, put each term on a line followed by `: ` and its definition on the next line. Keep related entries together without blank lines.
- Use `- [ ]` for checks the reader can perform. Progress is stored in the browser for each page and item.
- Use `$$` on separate lines around a display formula. Single dollar signs are reserved for literal text such as `$A$1`.
- In JavaScript and TypeScript examples, use `// [!code highlight]` for a key line, `focus` for a short excerpt, and `warning` or `error` for a risk or failure path. In migration examples, mark old lines with `// [!code --]` and replacements with `// [!code ++]`. Copy and Markdown export include only the resulting code.

For more information about contributing to Web SDK, see the [main repository](https://github.com/dream-num/univer).
