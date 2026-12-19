import mapValues from "lodash/mapValues";

const upperCaseValue = (value: any): any => {
  if (typeof value === "string") return value.toUpperCase();
  if (Array.isArray(value)) return value.map(upperCaseValue);
  if (value && typeof value === "object") {
    return mapValues(value, upperCaseValue);
  }
  return value;
};

export const upperCaseValues = (obj: any): any => {
  if (!obj) return undefined;
  return upperCaseValue(obj);
};
