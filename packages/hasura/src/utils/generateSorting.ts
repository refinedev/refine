import type { CrudSort, CrudSorting } from "@refinedev/core";
import setWith from "lodash/setWith";

export type HasuraSortOrder = "asc" | "desc";
export type HasuraSorting = HasuraSortOrder | { [key: string]: HasuraSorting };

export type HasuraSortingType = Record<string, HasuraSorting>;

const generateNestedSorting = (sorter: CrudSort): HasuraSortingType => {
  const { field, order } = sorter;
  const fieldsArray = field.split(".");

  return {
    ...setWith({}, fieldsArray, order, Object),
  };
};

export const generateSorting = (
  sorters: CrudSorting | undefined,
): HasuraSortingType[] | undefined => {
  if (!sorters) {
    return undefined;
  }

  return sorters.map((sorter) => generateNestedSorting(sorter));
};
