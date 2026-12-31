import { describe, expect, it } from "vitest";
import { emailConfigurationSchema } from "@/pages/emailConfigurations/schemas/emailConfigurationSchema";
import { featureCatalogSchemas } from "./featureCatalogSchemas";
import { moduleSchemas } from "./moduleSchemas";
import { platformPermissionSchemas } from "./platformPermissionSchemas";
import { roleSchemas as platformRoleSchemas } from "./platformRoleSchemas";
import { permissionSchemas } from "./permissionSchemas";
import { productSchemas } from "./productSchemas";
import { projectSchemas } from "./projectSchemas";
import { roleSchemas } from "./roleSchemas";
import { taskSchemas } from "./taskSchemas";
import { tenantSchemas } from "./tenantSchemas";
import { tenantSettingSchemas } from "./tenantSettingSchemas";
import { userSchemas } from "./userSchemas";
import { userGroupSchemas, addMembersSchema } from "./userGroupSchemas";
import { companySchemas } from "./companySchemas";
import { emailTemplateSchema } from "./emailTemplateSchema";
import { userPasswordSchemas } from "./userPasswordSchemas";
import { tenantPasswordSchemas } from "./tenantPasswordSchemas";

const formSchemas = [
  ["email configuration", emailConfigurationSchema],
  ["feature catalog", featureCatalogSchemas],
  ["module", moduleSchemas],
  ["platform permission", platformPermissionSchemas],
  ["platform role", platformRoleSchemas],
  ["permission", permissionSchemas],
  ["product", productSchemas],
  ["project", projectSchemas],
  ["role", roleSchemas],
  ["task", taskSchemas],
  ["tenant", tenantSchemas],
  ["tenant settings", tenantSettingSchemas],
  ["user", userSchemas],
  ["user group", userGroupSchemas],
  ["add members", addMembersSchema],
  ["company", companySchemas],
  ["email template", emailTemplateSchema],
  ["user password", userPasswordSchemas],
  ["tenant password", tenantPasswordSchemas],
];

describe("required form validation messages", () => {
  it("does not show a generic Required message for missing fields", () => {
    for (const [formName, schema] of formSchemas) {
      const result = schema.safeParse({});
      if (result.success) continue;

      const genericMessages = result.error.issues.filter((issue) => issue.message === "Required");
      expect(genericMessages, `${formName} should provide field-specific required messages`).toHaveLength(0);
    }
  });

  it("uses field labels for Module and Feature Catalog required fields", () => {
    const moduleResult = moduleSchemas.safeParse({});
    const moduleIssues = moduleResult.success ? [] : moduleResult.error.issues;
    const moduleMessageFor = (field: string) => moduleIssues.find((issue) => issue.path[0] === field)?.message;

    expect(moduleMessageFor("name")).toBe("Module name is required");
    expect(moduleMessageFor("code")).toBe("Code is required");
    expect(moduleMessageFor("routeKey")).toBe("Route key is required");

    const featureResult = featureCatalogSchemas.safeParse({});
    const featureIssues = featureResult.success ? [] : featureResult.error.issues;
    const featureMessageFor = (field: string) => featureIssues.find((issue) => issue.path[0] === field)?.message;

    expect(featureMessageFor("name")).toBe("Feature name is required");
    expect(featureMessageFor("featureType")).toBe("Feature type is required");
    expect(featureMessageFor("features")).toBe("Feature configuration is required");
  });
});
