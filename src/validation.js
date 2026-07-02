import * as yup from "yup";

const titleSchema = yup
  .string()
  .transform((value) => (typeof value === "string" ? value.trim() : value))
  .min(1, "Title cannot be empty")
  .required("Title is required");

export const createTodoSchema = yup.object({
  title: titleSchema,
  description: yup.string().nullable().default(""),
});

export const updateTodoSchema = yup.object({
  title: titleSchema.notRequired(),
  description: yup.string().nullable(),
  completed: yup.boolean(),
})
  .noUnknown(true, "Unknown field in request body")
  .test(
    "at-least-one-field",
    "Provide at least one field to update",
    (value) => !!value && Object.keys(value).length > 0
  );
