import { describe, expect, it } from "vitest";
import { featureCatalogSchemas } from "./featureCatalogSchemas";
import { moduleSchemas } from "./moduleSchemas";

const validModule = {
  name: "Project management",
  code: "project_management",
  routeKey: "/projects",
  status: "active",
  sortOrder: 0,
  settings: {},
};

const validFeatureCatalog = {
  name: "Import and export",
  featureType: "access",
  status: "active",
  isSystem: false,
  features: {
    import: "true",
    export: "true",
    export_pdf: "true",
  },
};

describe("module and feature catalog UI validation", () => {
  it("matches module name, description, numeric, and settings constraints", () => {
    expect(moduleSchemas.safeParse(validModule).success).toBe(true);
    expect(moduleSchemas.safeParse({ ...validModule, name: " Project management " }).success).toBe(false);
    expect(moduleSchemas.safeParse({ ...validModule, description: "x".repeat(2001) }).success).toBe(false);
    expect(moduleSchemas.safeParse({ ...validModule, sortOrder: "" }).success).toBe(false);
    expect(moduleSchemas.safeParse({ ...validModule, settings: { invalid: Number.NaN } }).success).toBe(false);
    expect(
      moduleSchemas.safeParse({
        ...validModule,
        settings: Object.fromEntries(Array.from({ length: 101 }, (_, index) => [`setting${index}`, true])),
      }).success,
    ).toBe(false);
  });

  it("matches feature configuration key, value, count, and depth constraints", () => {
    expect(featureCatalogSchemas.safeParse(validFeatureCatalog).success).toBe(true);
    expect(featureCatalogSchemas.safeParse({
      ...validFeatureCatalog,
      features: JSON.parse('{"__proto__":"blocked"}'),
    }).success).toBe(false);
    expect(featureCatalogSchemas.safeParse({
      ...validFeatureCatalog,
      features: { ["k".repeat(129)]: "value" },
    }).success).toBe(false);
    expect(featureCatalogSchemas.safeParse({
      ...validFeatureCatalog,
      features: { setting: "x".repeat(16385) },
    }).success).toBe(false);

    let acceptedDepth: unknown = "leaf";
    for (let depth = 0; depth < 15; depth += 1) acceptedDepth = { child: acceptedDepth };
    expect(featureCatalogSchemas.safeParse({
      ...validFeatureCatalog,
      features: { nested: acceptedDepth },
    }).success).toBe(true);

    const excessiveDepth = { child: acceptedDepth };
    expect(featureCatalogSchemas.safeParse({
      ...validFeatureCatalog,
      features: { nested: excessiveDepth },
    }).success).toBe(false);
  });

  it("blocks module and feature catalog request bodies above the server JSON limit", () => {
    expect(moduleSchemas.safeParse({
      ...validModule,
      settings: { payload: "x".repeat(8500) },
    }).success).toBe(false);
    expect(featureCatalogSchemas.safeParse({
      ...validFeatureCatalog,
      features: { payload: "x".repeat(8500) },
    }).success).toBe(false);
  });
});
