import { describe, expect, test } from "bun:test";
import {
  cMenu,
  cTemp,
  cOk,
  cError,
  cDim,
  cHeader,
} from "../../src/utils/colors";

describe("re-exports de picocolors", () => {
  test("todas las funciones envuelven el texto de entrada", () => {
    const fns = [cMenu, cTemp, cOk, cError, cDim];
    for (const fn of fns) {
      expect(typeof fn).toBe("function");
      expect(fn("abc")).toContain("abc");
    }
  });

  test("cHeader aplica negrita sobre el texto", () => {
    expect(typeof cHeader).toBe("function");
    expect(cHeader("WEATHER CLI")).toContain("WEATHER CLI");
  });
});
