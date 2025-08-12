import { describe, test, expect } from "bun:test";
import { configLoader } from "../src/utils/io/ConfigLoader.js";

describe("ConfigLoader", () => {
  test("should load DIRECTORY.output configuration", () => {
    const output = configLoader.load("DIRECTORY", "output");
    expect(output).toBe("output");
  });

  test("should load DIRECTORY.filename configuration", () => {
    const filename = configLoader.load("DIRECTORY", "filename");
    expect(filename).toBe("title");
  });

  test("should load SCRIBD.rendertime configuration", () => {
    const rendertime = configLoader.load("SCRIBD", "rendertime");
    expect(rendertime).toBe("100");
  });

  test("should throw error for unknown section", () => {
    expect(() => {
      configLoader.load("UNKNOWN_SECTION", "output");
    }).toThrow(TypeError);
  });

  test("should throw error for unknown key", () => {
    expect(() => {
      configLoader.load("DIRECTORY", "unknown_key");
    }).toThrow(TypeError);
  });
});
