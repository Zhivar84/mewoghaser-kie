import NextLink from "next/link";
import type { ComponentPropsWithoutRef } from "react";

type Props = Omit<ComponentPropsWithoutRef<"a">, "href"> & { href: string };

export default function AppLink({ href, ...props }: Props) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH;
  if (!base) return <NextLink href={href} {...props} />;

  // GitHub Pages serves Next's route payloads as plain text. Navigate to HTML directly.
  const path = href.replace(/\/?(?=[?#]|$)/, "/");
  return <a href={base + path} {...props} />;
}
