This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Writing Posts

Add Markdown posts as `.md` files under `content/posts`.

Each post requires `title` and `publishedAt` frontmatter. `tags` is optional.

```md
---
title: Article title
publishedAt: 2026-06-24T18:00:00+09:00
tags:
  - 技術
  - AI
---

Write Markdown here.
```

Posts are published at `/posts/{id}`. If `id` is omitted, the URL id is generated
from the filename. Set `id` explicitly when migrating an existing post or when
the URL must stay fixed.

See `docs/markdown-posts.md` for more details.

`npm run build` generates title-based share images for Markdown and microCMS
posts before Next.js builds. The PNGs in `public/og` and their manifest are
generated files, not committed. Vercel retains unchanged renders in its build
cache when available. For local development, run `npm run generate:og` to
generate or refresh the images without building the site.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
