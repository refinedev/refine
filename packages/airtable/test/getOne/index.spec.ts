import nock from "nock";
import dataProvider from "../../src/index";
import "./index.mock";

describe("getOne", () => {
  it("keeps the record ID when a column is named id", async () => {
    nock("https://api.airtable.com")
      .get("/v0/appExample/posts/recExample")
      .query({})
      .reply(200, {
        id: "recExample",
        fields: { id: "external-id", title: "Example" },
      });

    const { data } = await dataProvider("test", "appExample").getOne({
      resource: "posts",
      id: "recExample",
    });

    expect(data).toEqual({ id: "recExample", title: "Example" });
  });

  it("correct response", async () => {
    const response = await dataProvider(
      "keywoytODSr6xAqfg",
      "appKYl1H4k9g73sBT",
    ).getOne({ resource: "posts", id: "recLKRioqifTrPUIz" });

    const { data } = response;

    expect(data.title).toBe("Hello World!");
    expect(data.status).toBe("rejected");
    expect(data.category).toEqual(["recDBRJljBDFH4rIh"]);
  });
});
