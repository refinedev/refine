import axios from "axios";

import JsonServer from "../../src/index";

describe("deleteOne", () => {
  it("correct response", async () => {
    const response = await JsonServer(
      "https://api.fake-rest.refine.dev",
      axios,
    ).deleteOne({ resource: "posts", id: "1" });

    const { data } = response;

    expect(data).toEqual({});
  });

  it("sends variables as body and meta.headers with the default delete method", async () => {
    const { data } = await JsonServer(
      "https://api.fake-rest.refine.dev",
      axios,
    ).deleteOne({
      resource: "posts",
      id: "2",
      variables: { reason: "spam" },
      meta: { headers: { "x-custom": "1" } },
    });

    expect(data).toEqual({ method: "delete" });
  });

  it.each([
    { method: "post", id: "3" },
    { method: "put", id: "4" },
    { method: "patch", id: "5" },
  ])(
    "sends variables as body and meta.headers when meta.method is $method",
    async ({ method, id }) => {
      const { data } = await JsonServer(
        "https://api.fake-rest.refine.dev",
        axios,
      ).deleteOne({
        resource: "posts",
        id,
        variables: { reason: "spam" },
        meta: { method, headers: { "x-custom": "1" } },
      });

      expect(data).toEqual({ method });
    },
  );
});
