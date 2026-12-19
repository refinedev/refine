import type { GraphQLClient } from "graphql-request";
import dataProvider from "../../src/index";

describe("getList sorting by a relation field", () => {
  it("sends a nested order by with graphql-default naming convention", async () => {
    const request = vi.fn().mockResolvedValue({
      posts: [],
      postsAggregate: { aggregate: { count: 0 } },
    });
    const client = { request } as unknown as GraphQLClient;

    await dataProvider(client, { namingConvention: "graphql-default" }).getList(
      {
        resource: "posts",
        sorters: [{ field: "category.title", order: "asc" }],
      },
    );

    expect(request.mock.calls[0][1]).toMatchObject({
      orderBy: { category: { title: "ASC" } },
    });
  });
});
