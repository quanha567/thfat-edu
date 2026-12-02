import { t } from "elysia";

export const UploadResponseSchema = t.Object({
  url: t.String({ description: "Public URL of the uploaded file on the CDN" }),
  key: t.String({ description: "Object key in the R2 bucket" }),
});

export type TUploadResponse = {
  url: string;
  key: string;
};
