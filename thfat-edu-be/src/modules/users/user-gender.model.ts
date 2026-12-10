import { type Static, t } from "elysia";

export const UserGenderSchema = t.Union([
  t.Literal("male"),
  t.Literal("female"),
  t.Literal("other"),
]);
export type TUserGender = Static<typeof UserGenderSchema>;
