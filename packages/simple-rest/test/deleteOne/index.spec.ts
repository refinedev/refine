import axios from "axios";

import JsonServer from "../../src/index";

describe("deleteOne", () => {
  const API_URL = "https://api.fake-rest.refine.dev";
  const variables = { reason: "test" };
  const headers = { Authorization: "Bearer test-token" };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("correct response", async () => {
    const response = await JsonServer(API_URL, axios).deleteOne({
      resource: "posts",
      id: "1",
    });

    expect(response.data).toEqual({});
  });

  it.each(["post", "put", "patch"] as const)(
    "should send variables as body and preserve headers when method is %s",
    async (method) => {
      const mockRequest = vi
        .spyOn(axios, method)
        .mockResolvedValue({ data: {} } as any);

      await JsonServer(API_URL, axios).deleteOne({
        resource: "posts",
        id: "1",
        variables,
        meta: {
          method,
          headers,
        },
      });

      expect(mockRequest).toHaveBeenCalledWith(
        `${API_URL}/posts/1`,
        variables,
        { headers },
      );
    },
  );
});
