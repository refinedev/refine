import { describe, expect, it, vi } from "vitest";

const doc = {
  $id: "appwrite-doc-id",
  id: "external-id",
  title: "Example",
};

vi.mock("appwrite", async () => {
  const actual = await vi.importActual<typeof import("appwrite")>("appwrite");
  class MockDatabases {
    listDocuments = vi.fn().mockResolvedValue({ total: 1, documents: [doc] });
    getDocument = vi.fn().mockResolvedValue(doc);
    updateDocument = vi.fn().mockResolvedValue(doc);
    createDocument = vi.fn().mockResolvedValue(doc);
  }
  return {
    ...actual,
    Databases: MockDatabases,
  };
});

import { dataProvider } from "../../src/index";
import { client } from "../appwriteClient";

describe("preserve record id", () => {
  const provider = dataProvider(client, { databaseId: "default" });

  it("keeps $id as id when document attributes contain an id field", async () => {
    const listRes = await provider.getList({ resource: "posts" });
    expect(listRes.data[0]).toEqual({
      id: "appwrite-doc-id",
      title: "Example",
    });

    const oneRes = await provider.getOne({
      resource: "posts",
      id: "appwrite-doc-id",
    });
    expect(oneRes.data).toEqual({ id: "appwrite-doc-id", title: "Example" });

    const createRes = await provider.create({
      resource: "posts",
      variables: { title: "Example" },
    });
    expect(createRes.data).toEqual({
      id: "appwrite-doc-id",
      title: "Example",
    });

    const createManyRes = await provider.createMany!({
      resource: "posts",
      variables: [{ title: "Example" }],
    });
    expect(createManyRes.data[0]).toEqual({
      id: "appwrite-doc-id",
      title: "Example",
    });

    const updateRes = await provider.update({
      resource: "posts",
      id: "appwrite-doc-id",
      variables: { title: "Example" },
    });
    expect(updateRes.data).toEqual({
      id: "appwrite-doc-id",
      title: "Example",
    });

    const updateManyRes = await provider.updateMany!({
      resource: "posts",
      ids: ["appwrite-doc-id"],
      variables: { title: "Example" },
    });
    expect(updateManyRes.data[0]).toEqual({
      id: "appwrite-doc-id",
      title: "Example",
    });

    const getManyRes = await provider.getMany!({
      resource: "posts",
      ids: ["appwrite-doc-id"],
    });
    expect(getManyRes.data[0]).toEqual({
      id: "appwrite-doc-id",
      title: "Example",
    });
  });
});
