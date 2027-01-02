import type { CrudFilter } from "@refinedev/core";
import { mapOperator } from "./mapOperator";

const escapePostgrestQuoted = (value: string): string =>
  value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

const formatPostgrestValue = (raw: unknown): string => {
  const str = String(raw);
  if (/[,()"\\]/.test(str)) {
    return `"${escapePostgrestQuoted(str)}"`;
  }
  return str;
};

const serializeLogicalItem = (item: CrudFilter): string | undefined => {
  if (item.operator === "or" || item.operator === "and") {
    const children = item.value
      .map((child) => serializeLogicalItem(child))
      .filter((part): part is string => Boolean(part));
    if (children.length === 0) {
      return undefined;
    }
    return `${item.operator}(${children.join(",")})`;
  }

  if (!("field" in item)) {
    return undefined;
  }

  if (item.operator === "null") {
    return `${item.field}.is.null`;
  }

  let value: unknown = item.value;

  if (item.operator === "ina" || item.operator === "nina") {
    value = `{${item.value.map((val: any) => `"${escapePostgrestQuoted(String(val))}"`).join(",")}}`;
  } else if (item.operator === "contains" || item.operator === "containss") {
    value = `"%${escapePostgrestQuoted(String(value))}%"`;
  } else if (item.operator === "startswith") {
    value = formatPostgrestValue(`${value}%`);
  } else if (item.operator === "endswith") {
    value = formatPostgrestValue(`%${value}`);
  } else if (item.operator === "in") {
    value = `(${item.value.map((val: any) => `"${escapePostgrestQuoted(String(val))}"`).join(",")})`;
  } else {
    value = formatPostgrestValue(value);
  }

  return `${item.field}.${mapOperator(item.operator)}.${value}`;
};

export const generateFilter = (filter: CrudFilter, query: any) => {
  switch (filter.operator) {
    case "eq":
      return query.eq(filter.field, filter.value);
    case "ne":
      return query.neq(filter.field, filter.value);
    case "in":
      return query.in(filter.field, filter.value);
    case "ina":
      return query.contains(filter.field, filter.value);
    case "nina":
      return query.not(
        filter.field,
        "cs",
        `{${filter.value.map((val: any) => `"${val}"`).join(",")}}`,
      );

    case "gt":
      return query.gt(filter.field, filter.value);
    case "gte":
      return query.gte(filter.field, filter.value);
    case "lt":
      return query.lt(filter.field, filter.value);
    case "lte":
      return query.lte(filter.field, filter.value);
    case "between":
      if (filter.value.length !== 2) {
        throw new Error(
          `[@refinedev/supabase]: Unexpected length ${filter.value.length}. Between operator expects a range between 2 values.`,
        );
      }
      return query
        .gte(filter.field, filter.value[0])
        .lte(filter.field, filter.value[1]);
    case "contains":
      return query.ilike(filter.field, `%${filter.value}%`);
    case "containss":
      return query.like(filter.field, `%${filter.value}%`);
    case "null":
      return query.is(filter.field, null);
    case "startswith":
      return query.ilike(filter.field, `${filter.value}%`);
    case "endswith":
      return query.ilike(filter.field, `%${filter.value}`);
    case "or": {
      const orSyntax = filter.value
        .map((item) => serializeLogicalItem(item))
        .filter((part): part is string => Boolean(part))
        .join(",");
      return query.or(orSyntax);
    }

    case "and":
      if (!Array.isArray(filter.value)) {
        throw Error("Operator 'and' is not supported");
      }
      return filter.value.reduce(
        (acc, item) => generateFilter(item, acc),
        query,
      );
    default:
      return query.filter(
        filter.field,
        mapOperator(filter.operator),
        filter.value,
      );
  }
};
