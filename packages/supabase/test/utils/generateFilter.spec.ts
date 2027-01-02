import type { CrudFilter } from "@refinedev/core";
import { generateFilter } from "../../src/utils";

const createMockQuery = () => {
  const calls: Array<{ method: string; args: unknown[] }> = [];
  const query: Record<string, any> = {};
  for (const method of ["eq", "neq", "in", "contains", "not", "gt", "gte", "lt", "lte", "ilike", "like", "is", "or", "filter"]) {
    query[method] = (...args: unknown[]) => {
      calls.push({ method, args });
      return query;
    };
  }
  return { query, calls };
};

describe("generateFilter", () => {
  it("should throw error if operator is and with non-array value", () => {
    const filter = {
      field: "id",
      operator: "and",
      value: "5",
    } as unknown as CrudFilter;

    expect(() => generateFilter(filter, vi.fn())).toThrow(
      "Operator 'and' is not supported",
    );
  });

  it("serializes null operator inside or as is.null instead of is.true (#7733)", () => {
    const { query, calls } = createMockQuery();
    generateFilter(
      {
        operator: "or",
        value: [
          { field: "deleted_at", operator: "null", value: true },
          { field: "a", operator: "eq", value: 1 },
        ],
      },
      query,
    );
    expect(calls).toEqual([{ method: "or", args: ["deleted_at.is.null,a.eq.1"] }]);
  });

  it("serializes nested and/or groups inside or without dropping them (#7733)", () => {
    const { query, calls } = createMockQuery();
    generateFilter(
      {
        operator: "or",
        value: [
          { field: "status", operator: "eq", value: "draft" },
          {
            operator: "and",
            value: [
              { field: "price", operator: "gt", value: 10 },
              { field: "stock", operator: "gt", value: 0 },
            ],
          },
        ],
      },
      query,
    );
    expect(calls).toEqual([
      { method: "or", args: ["status.eq.draft,and(price.gt.10,stock.gt.0)"] },
    ]);
  });

  it("quotes and escapes values containing PostgREST reserved characters inside or (#7733)", () => {
    const { query, calls } = createMockQuery();
    generateFilter(
      {
        operator: "or",
        value: [
          { field: "title", operator: "eq", value: "Smith, John" },
          { field: "note", operator: "contains", value: 'a"b\\c' },
        ],
      },
      query,
    );
    expect(calls).toEqual([
      { method: "or", args: ['title.eq."Smith, John",note.ilike."%a\\"b\\\\c%"'] },
    ]);
  });

  it("applies top-level and filter children sequentially (#7733)", () => {
    const { query, calls } = createMockQuery();
    generateFilter(
      {
        operator: "and",
        value: [
          { field: "status", operator: "eq", value: "published" },
          { field: "views", operator: "gt", value: 10 },
        ],
      },
      query,
    );
    expect(calls).toEqual([
      { method: "eq", args: ["status", "published"] },
      { method: "gt", args: ["views", 10] },
    ]);
  });
});
