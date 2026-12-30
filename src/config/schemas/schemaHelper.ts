import { z } from "zod";
import { isValidEmail } from "@/lib/emailValidation";

export const generateSchemaFromFields = (fields) => {
  const schemaShape = {};

  fields.forEach((field) => {

    // if (field.type === "select" && field.isMulti) {
    //   baseValidation = z.array(z.string(), {
    //     required_error: `Please select ${field.label || "an option"}`,
    //   });
    // }

    // strict email check (rejects .com.com / .com.io.edu); applied after .min() below
    const withEmailCheck = (schema) =>
      field.type === "email"
        ? schema.refine((v) => !v || isValidEmail(v), { message: "Invalid email address" })
        : schema;

    if (field.required) {
      if (field.type === "date" || field.type === "number") {
        //  schemaShape[field.name] = baseValidation;
      } else if (field.type === "select" && field.isMulti) {
        //  schemaShape[field.name] = baseValidation.min(1, { message: `${field.label} is required` });
      } else {
        //  schemaShape[field.name] = withEmailCheck(baseValidation.min(1, { message: `${field.label} is required` }));
      }
    } else {
      schemaShape[field.name] = z.preprocess(
        (val) => {
          if (field.type === "select" && field.isMulti && Array.isArray(val) && val.length === 0) return undefined;
          return val === "" || val === null || Number.isNaN(val) ? undefined : val;
        },
        // withEmailCheck(baseValidation).optional()
      );
    }
  });

  return z.object(schemaShape);
};