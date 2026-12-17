import Link from "next/link";
import type { AnchorHTMLAttributes } from "react";

/** Internal links go through next/link (base path + prefetch); others stay <a>. */
export function MdLink({ href = "", children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}
