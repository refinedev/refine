<p align="center">
  <a href="https://refine.dev/core/">
    <img src="https://refine.ams3.cdn.digitaloceanspaces.com/readme/refine-readme-banner.png" alt="Refine" width="100%">
  </a>
</p>

# Refine Core

**Build admin panels, dashboards, and internal tools with React.** Refine Core is a headless framework that connects your components to your API, router, and authentication system. You control the markup and styling.

[![npm version](https://img.shields.io/npm/v/@refinedev/core.svg)](https://www.npmjs.com/package/@refinedev/core)
[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/refinedev/refine/blob/main/LICENSE)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/8101/badge)](https://www.bestpractices.dev/projects/8101)
[![Discord](https://img.shields.io/discord/837692625737613362.svg?label=Discord&logo=discord&logoColor=white&color=5865F2)](https://discord.gg/refine)

[Quick start](#quick-start) · [Examples](#examples) · [Documentation](https://refine.dev/core/docs/) · [Tutorial](https://refine.dev/core/tutorial/essentials/intro/) · [Templates](https://refine.dev/core/templates/) · [Contributing](#contributing)

## Quick start

Run a working posts app with **Node.js 20 or later** and **npm**. The example uses a public demo API, so you can try it without setting up a backend.

```sh
npm create refine-app@latest -- --example base-headless
cd base-headless
npm run dev
```

Open the local URL printed in your terminal. You should see a table of posts at `/posts`. Try filtering by title, then open a post to edit it.

**Starting your own project?** Run `npm create refine-app@latest my-refine-app` to choose your stack interactively. You can also [try Refine in your browser](https://refine.dev/core/?playground=true) or [build with Refine AI](https://refine.dev/).

## How it works

A **resource** names a collection, such as `posts`. A **hook** asks for an operation on that collection. A **data provider** translates the operation into a request your API understands.

To see those pieces in isolation, temporarily replace `src/App.tsx` in the quick start with this read-only view. It uses the same dependencies and renders five post titles as plain HTML.

```tsx
import { Refine, useList } from "@refinedev/core";
import dataProvider from "@refinedev/simple-rest";

type Post = { id: number; title: string };

const api = dataProvider("https://api.fake-rest.refine.dev");

export default function App() {
  return (
    <Refine dataProvider={api}>
      <PostList />
    </Refine>
  );
}

function PostList() {
  const { result, query } = useList<Post>({
    resource: "posts",
    pagination: { currentPage: 1, pageSize: 5 },
  });

  if (query.isLoading) return <p>Loading posts…</p>;
  if (query.isError) return <p role="alert">Could not load posts.</p>;
  if (!result.data.length) return <p>No posts yet.</p>;

  return (
    <ul>
      {result.data.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  );
}
```

Change `currentPage` to `2` and watch the **Network** tab in your browser. The [Simple REST provider](https://github.com/refinedev/refine/blob/main/packages/simple-rest/src/provider.ts) requests the next five posts with `_start=5` and `_end=10`. [`useList`](https://refine.dev/core/docs/data/hooks/use-list/) exposes the records in `result.data` and the request state in `query`. TanStack Query manages caching and refetching.

To bring back the table and forms, restore the [original App.tsx](https://github.com/refinedev/refine/blob/main/examples/base-headless/src/App.tsx). Follow a post through the [list](https://github.com/refinedev/refine/blob/main/examples/base-headless/src/pages/posts/list.tsx), [create](https://github.com/refinedev/refine/blob/main/examples/base-headless/src/pages/posts/create.tsx), and [edit](https://github.com/refinedev/refine/blob/main/examples/base-headless/src/pages/posts/edit.tsx) pages.

## Choose your stack

Providers let you change how the app talks to external services while keeping the same React hooks. For example, if your API uses a different pagination format, adapt `getList` in your provider and keep the post list component.

| What you need | Where to start |
| --- | --- |
| Connect a backend | [REST](https://github.com/refinedev/refine/tree/main/packages/rest), [GraphQL](https://github.com/refinedev/refine/tree/main/packages/graphql), [Supabase](https://github.com/refinedev/refine/tree/main/packages/supabase), [Hasura](https://github.com/refinedev/refine/tree/main/packages/hasura), or a custom data provider |
| Build the interface | Your own components, [Ant Design](https://github.com/refinedev/refine/tree/main/packages/antd), [Material UI](https://github.com/refinedev/refine/tree/main/packages/mui), [Mantine](https://github.com/refinedev/refine/tree/main/packages/mantine), or [Chakra UI](https://github.com/refinedev/refine/tree/main/packages/chakra-ui) |
| Manage forms and tables | [React Hook Form](https://github.com/refinedev/refine/tree/main/packages/react-hook-form) and [TanStack Table](https://github.com/refinedev/refine/tree/main/packages/react-table) |
| Link records to URLs | [React Router](https://github.com/refinedev/refine/tree/main/packages/react-router), [Next.js](https://github.com/refinedev/refine/tree/main/packages/nextjs-router), or [Remix](https://github.com/refinedev/refine/tree/main/packages/remix-router) |
| Handle sign-in and permissions | [Authentication](https://github.com/refinedev/refine/tree/main/examples/auth-headless) for user sessions and [access control](https://github.com/refinedev/refine/tree/main/examples/access-control-casbin) for permitted actions |
| Respond to live changes | [Subscribe to events with Ably](https://github.com/refinedev/refine/tree/main/examples/live-provider-ably) |

## Examples

| Project | What to explore |
| --- | --- |
| [Fine Foods admin panel](https://github.com/refinedev/refine/tree/main/examples/finefoods-antd) | Manage orders, customers, couriers, and stores in one Ant Design app. |
| [Community CRM](https://github.com/refinedev/refine/tree/main/examples/app-crm-minimal) | See how a larger app organizes GraphQL queries, routes, and providers. |
| [Material UI data grid](https://github.com/refinedev/refine/tree/main/examples/table-material-ui-use-data-grid) | Connect `useDataGrid` to a table of posts. |
| [Headless Next.js app](https://github.com/refinedev/refine/tree/main/examples/with-nextjs-headless) | Explore routing and data fetching with custom components. |

[Browse all examples](https://github.com/refinedev/refine/tree/main/examples) · [Explore community projects](https://github.com/refinedev/awesome-refine)

## Contributing

Found a bug? [Search existing issues](https://github.com/refinedev/refine/issues) or [open a report](https://github.com/refinedev/refine/issues/new/choose) with steps to reproduce it. For help with your app, join the [Discord community](https://discord.gg/refine).

Read the [contributing guide](https://refine.dev/core/docs/guides-concepts/contributing/) and [code of conduct](https://github.com/refinedev/refine/blob/main/CODE_OF_CONDUCT.md) before submitting a pull request. To report a vulnerability, follow the [security policy](https://github.com/refinedev/refine/blob/main/SECURITY.md).

Thanks to [everyone who contributes](https://github.com/refinedev/refine/graphs/contributors) code, documentation, examples, and answers.

## License

[MIT](https://github.com/refinedev/refine/blob/main/LICENSE) © Refine Development Inc.
