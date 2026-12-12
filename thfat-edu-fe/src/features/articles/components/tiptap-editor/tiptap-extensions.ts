import { Image as TiptapImage } from "@tiptap/extension-image";
import { Link as TiptapLink } from "@tiptap/extension-link";
import { TableKit } from "@tiptap/extension-table";
import { StarterKit } from "@tiptap/starter-kit";

export const TIPTAP_EXTENSIONS = [
  StarterKit.configure({
    heading: {
      levels: [1, 2, 3, 4],
    },
    link: false,
  }),
  TiptapLink.configure({
    openOnClick: false,
    HTMLAttributes: {
      class: "text-primary-600 underline underline-offset-2",
    },
  }),
  TiptapImage.configure({
    inline: true,
    HTMLAttributes: {
      class: "rounded-lg max-w-full my-4 shadow-2xs mx-auto",
    },
  }),
  TableKit,
];
