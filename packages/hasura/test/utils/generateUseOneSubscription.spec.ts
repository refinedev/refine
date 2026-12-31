import {
  generateUseOneSubscription,
  genereteUseOneSubscription,
} from "../../src/utils";
import type { MetaQuery } from "@refinedev/core";

describe("genereteUseOneSubscription (deprecated)", () => {
  const resource = "post";
  const meta: MetaQuery = {
    operation: "post",
    fields: ["id", "title", "createdAt"],
  };
  const id = "1";

  it("should generate the same result as generateUseOneSubscription", () => {
    const generateUseOneSubscriptionResult = generateUseOneSubscription({
      resource,
      meta,
      id,
    });

    const genereteUseOneSubscriptionResult = genereteUseOneSubscription({
      resource,
      meta,
      id,
    });

    expect(genereteUseOneSubscriptionResult).toEqual(
      generateUseOneSubscriptionResult,
    );
  });
});

describe("generateUseOneSubscription", () => {
  const resource = "post";
  const meta: MetaQuery = {
    fields: ["id", "title"],
  };

  it("should use the configured ID type for meta.fields", () => {
    const { query, variables } = generateUseOneSubscription({
      resource,
      meta,
      id: 1,
      idType: "Int",
    });

    expect(query).toMatch(/\$id\s*:\s*Int!/);
    expect(variables).toEqual({ id: 1 });
  });

  it("should default to uuid for meta.fields", () => {
    const id = "b3fee983-7c81-40b8-8d69-7da187fcffc1";
    const { query, variables } = generateUseOneSubscription({
      resource,
      meta,
      id,
    });

    expect(query).toMatch(/\$id\s*:\s*uuid!/);
    expect(variables).toEqual({ id });
  });
});
