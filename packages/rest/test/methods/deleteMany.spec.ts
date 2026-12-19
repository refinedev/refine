import nock from "nock";
import { API_URL, createDataProvider } from "..";

const queryParams = { ids: "1,2" };

describe("deleteMany", () => {
  beforeEach(() => {
    nock.cleanAll();
  });

  it("should return the mapped data", async () => {
    const response = [{ id: 1 }, { id: 2 }];

    nock(API_URL).delete("/deleteMany").query(queryParams).reply(200, response);

    const { dataProvider } = createDataProvider(API_URL, {
      deleteMany: {
        buildQueryParams: async (params) => ({ ids: params.ids.join(",") }),
        mapResponse: async (response) => await response.json(),
      },
    });

    const result = await dataProvider.deleteMany!({
      resource: "deleteMany",
      ids: [1, 2],
    });

    expect(result).toEqual({ data: response });
  });

  it("should throw the response body when the request fails", async () => {
    nock(API_URL)
      .delete("/deleteMany")
      .query(queryParams)
      .reply(500, { message: "failed" });

    const { dataProvider } = createDataProvider(API_URL, {
      deleteMany: {
        buildQueryParams: async (params) => ({ ids: params.ids.join(",") }),
        mapResponse: async (response) => await response.json(),
      },
    });

    await expect(
      dataProvider.deleteMany!({
        resource: "deleteMany",
        ids: [1, 2],
      }),
    ).rejects.toEqual({ message: "failed" });
  });

  it("should throw the transformed error when transformError is provided", async () => {
    nock(API_URL)
      .delete("/deleteMany")
      .query(queryParams)
      .reply(500, { message: "failed" });

    const { dataProvider } = createDataProvider(API_URL, {
      deleteMany: {
        buildQueryParams: async (params) => ({ ids: params.ids.join(",") }),
        mapResponse: async (response) => await response.json(),
        transformError: async (response) => ({
          message: "transformed",
          statusCode: response.status,
        }),
      },
    });

    await expect(
      dataProvider.deleteMany!({
        resource: "deleteMany",
        ids: [1, 2],
      }),
    ).rejects.toEqual({ message: "transformed", statusCode: 500 });
  });
});
