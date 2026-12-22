import type { ImgHTMLAttributes } from "react";
import { sizedImage } from "@/lib/sized-image";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width"> & {
  src: string;
  /** Breedte in pixels die opgehaald wordt: neem het dubbele van wat je toont (scherpe schermen). */
  fetchWidth: number;
};

/** <img> met een verkleinde SellQo-foto; mislukt die, dan komt het origineel. */
const SizedImage = ({ src, fetchWidth, ...rest }: Props) => (
  <img
    {...rest}
    src={sizedImage(src, fetchWidth)}
    onError={(e) => {
      const el = e.currentTarget;
      if (el.dataset.original) return;
      el.dataset.original = "true";
      el.src = src;
    }}
  />
);

export default SizedImage;
