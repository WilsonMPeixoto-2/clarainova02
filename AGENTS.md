# Project conventions

- Keep the independent document schema contract in `app-schema.ts` separate from generated preview types; it describes the migrations, not evidence that the connected database has been migrated.
- Map Deno's pinned Zod import to the installed Zod package for frontend TypeScript checks; preserve the Deno specifier so deployed functions still resolve their own dependency.