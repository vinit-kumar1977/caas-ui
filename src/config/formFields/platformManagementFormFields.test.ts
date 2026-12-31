import { describe, expect, it } from "vitest";
import {
  platformPermissionCreateFormFields,
  platformPermissionReadOnlyFormFields,
  platformPermissionUpdateFormFields,
} from "./platformPermissionFormFields";
import {
  platformRoleCreateFormFields,
  platformRoleReadOnlyFormFields,
  platformRoleUpdateFormFields,
} from "./platformRoleFormFields";
import {
  platformUserCreateFormFields,
  platformUserReadOnlyFormFields,
  platformUserUpdateFormFields,
} from "./platformUserFormFields";
import {
  moduleCreateFormFields,
  moduleReadOnlyFormFields,
  moduleUpdateFormFields,
} from "./moduleFormFields";
import {
  featureCatalogFormFields,
  featureCatalogReadOnlyFormFields,
} from "./featureCatalogFormFields";
import {
  productCreateFormFields,
  productReadOnlyFormFields,
  productUpdateFormFields,
} from "./productFormFields";
import {
  tenantManagementCreateFormFields,
  tenantManagementReadOnlyFormFields,
  tenantManagementUpdateFormFields,
} from "./tenantManagementFormFields";

type TestField = { name: string; colSpan?: string; readOnly?: boolean };
const fieldNames = (fields: TestField[]) => fields.map((field) => field.name);

describe("platform management form field parity", () => {
  it("keeps edit and detail fields aligned with create, except for secrets", () => {
    const formGroups: [TestField[], TestField[], TestField[], string[]?][] = [
      [platformPermissionCreateFormFields, platformPermissionUpdateFormFields, platformPermissionReadOnlyFormFields],
      [platformRoleCreateFormFields, platformRoleUpdateFormFields, platformRoleReadOnlyFormFields],
      [
        platformUserCreateFormFields,
        platformUserUpdateFormFields,
        platformUserReadOnlyFormFields,
        ["password"],
      ],
      [moduleCreateFormFields, moduleUpdateFormFields, moduleReadOnlyFormFields],
      [featureCatalogFormFields, featureCatalogFormFields, featureCatalogReadOnlyFormFields],
      [productCreateFormFields, productUpdateFormFields, productReadOnlyFormFields],
      [tenantManagementCreateFormFields, tenantManagementUpdateFormFields, tenantManagementReadOnlyFormFields],
    ];

    for (const [createFields, updateFields, detailFields, excludedFields = []] of formGroups) {
      const expectedNames = fieldNames(createFields).filter((name) => !excludedFields.includes(name));
      expect(fieldNames(updateFields)).toEqual(expectedNames);
      expect(fieldNames(detailFields)).toEqual(expectedNames);
      expect([...updateFields, ...detailFields].every((field) => field.colSpan === "col-span-12")).toBe(true);
    }
  });

  it("marks immutable edit fields read-only and every detail field read-only", () => {
    const immutableFields: [TestField[], string[]][] = [
      [platformPermissionUpdateFormFields, ["code", "resource", "action", "isSystem"]],
      [platformRoleUpdateFormFields, ["code"]],
      [platformUserUpdateFormFields, ["email"]],
      [productUpdateFormFields, ["code", "subDomain"]],
      [tenantManagementUpdateFormFields, ["code"]],
    ];

    for (const [fields, names] of immutableFields) {
      for (const name of names) {
        expect(fields.find((field) => field.name === name)?.readOnly).toBe(true);
      }
    }

    const detailGroups: TestField[][] = [
      platformPermissionReadOnlyFormFields,
      platformRoleReadOnlyFormFields,
      platformUserReadOnlyFormFields,
      moduleReadOnlyFormFields,
      featureCatalogReadOnlyFormFields,
      productReadOnlyFormFields,
      tenantManagementReadOnlyFormFields,
    ];
    for (const fields of detailGroups) {
      expect(fields.every((field) => field.readOnly)).toBe(true);
    }
  });

  it("uses the key-value editor for every platform settings/configuration form", () => {
    const settingsFields = [
      [moduleCreateFormFields, "settings"],
      [featureCatalogFormFields, "features"],
      [productCreateFormFields, "settings"],
      [tenantManagementCreateFormFields, "settings"],
    ] as const;

    for (const [fields, name] of settingsFields) {
      expect(fields.find((field) => field.name === name)?.type).toBe("key-value");
    }
  });
});
