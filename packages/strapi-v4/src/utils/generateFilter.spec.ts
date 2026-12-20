import { describe, expect, it } from "vitest";
import qs from "qs";

import { generateFilter } from "./generateFilter";

describe("generateFilter", () => {
  it("encodes reserved characters in scalar values exactly once", () => {
    const query = generateFilter([
      { field: "title", operator: "contains", value: "Tom & Jerry + 50%" },
    ]);

    expect(query).toBe(
      "filters[title][$containsi]=Tom%20%26%20Jerry%20%2B%2050%25",
    );
  });

  it("preserves each array value on a nested field", () => {
    const names = ["A&B", "C+D", "%2F"];
    const query = generateFilter([
      { field: "author.name", operator: "in", value: names },
    ]);

    expect(qs.parse(query)).toEqual({
      filters: { author: { name: { $in: names } } },
    });
  });
});
