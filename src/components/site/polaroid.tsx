import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  src: string;
  alt: string;
  caption?: ReactNode;
  rotate?: number;
  aspect?: string;
  className?: string;
  tape?: boolean;
  eager?: boolean;
  hover?: boolean;
  imgClassName?: string;
};

export function Polaroid({
  src,
  alt,
  caption,
  rotate = 0,
  aspect = "aspect-square",
  className,
  tape = false,
  eager = false,
  hover = true,
  imgClassName,
}: Props) {
  return (
    <figure
      className={cn("polaroid", hover && "polaroid-hover", className)}
      style={{ "--r": `${rotate}deg` } as CSSProperties}
    >
      {tape ? <span className="tape" aria-hidden="true" /> : null}
      <div className={cn("overflow-hidden bg-background", aspect)}>
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          decoding="async"
          className={cn("size-full object-cover", imgClassName ?? "film-photo")}
        />
      </div>
      <figcaption className="flex min-h-10 items-center justify-center px-1 py-2 text-center font-hand text-lg leading-tight text-ink-soft sm:min-h-12 sm:text-xl">
        {caption}
      </figcaption>
    </figure>
  );
}
