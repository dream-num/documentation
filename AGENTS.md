# Documentation Repository Context (`docs.univer.ai`)

## Audience & Positioning

This repository powers the **public Univer Office SDK documentation site** (`https://docs.univer.ai`), written for **external customers and application developers** evaluating, integrating, and deploying Univer Web SDK, Server SDK, and AI SDK.

It is **not** an internal engineering notebook, R&D benchmark tracker, or issue backlog.

## Editorial Boundaries

1. **External-developer perspective only**
   - Document verified public capabilities, public APIs, runnable examples, and production deployment practices.
   - Never expose internal-only URLs, internal consoles, CI runner details, or internal tracking issues.
2. **Do not publish unfixed internal engine weaknesses**
   - Known performance gaps, unoptimized edge cases, or negative diagnostic findings belong in internal engineering issues until fixed — never as public documentation sections.
3. **Performance & sizing reports: best-result-first**
   - Mirror `content/server/collaboration/performance*.mdx`: present our **latest recommended public SDK version on a single modern reference hardware configuration** (clearly stating the tested version and machine spec).
   - Do not clutter external performance docs with internal version-vs-version diffs or obsolete hardware generation comparisons.
4. **Evidence-backed recommendations only**
   - Every architectural recommendation, timeout/OOM isolation pattern, or capacity formula published here must be backed by verified measurements — do not publish unmeasured patterns or arbitrary heuristic percentages.
5. **API changes stay aligned with docs**
   - New public SDK APIs should be documented alongside (or sequenced explicitly right after) their upstream SDK PR, using the exact public TypeScript signatures and runnable examples.
6. **Structure & i18n**
   - Product UI feature guides live in `content/guides/<product>/features`; server-side conversion, storage, collaboration, and deployment guides live in `content/server/`.
   - Register new pages in the corresponding `meta.json` / `meta.<locale>.json` files.
   - Run `pnpm lint` and `pnpm typecheck` before opening a PR.
