"use client";

import type { ComponentProps, MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { requestSection } from "@/lib/section-nav";

type HashLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/**
 * Link to a section of a page, e.g. "/#converters".
 *
 * The section request is handed to the destination page directly (see section-nav), so it
 * works whether the page is already open or is reached by client navigation.
 */
export function HashLink({ href, onClick, ...rest }: HashLinkProps) {
  const pathname = usePathname();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const [path, sectionId] = href.split("#");
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
    if (event.defaultPrevented || modified || !sectionId) return;

    if (pathname === (path || "/")) {
      event.preventDefault();
      // Passing Next.js's own history state skips its router "restore" on pushState,
      // so the URL updates without a re-render that could interrupt the scroll.
      if (window.location.hash !== `#${sectionId}`) {
        window.history.pushState({ ...window.history.state }, "", `#${sectionId}`);
      }
    }
    requestSection(sectionId);
  };

  return <Link href={href} onClick={handleClick} {...rest} />;
}
