import type { ReactNode } from "react";

type CollapseProps = {
  open: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
};

/**
 * Slides its content open and closed by animating the grid row from 0fr to
 * 1fr, so the panel needs no measured height. Closed content stays in the
 * page for the animation but is hidden from screen readers and the keyboard.
 */
export function Collapse({ open, id, className = "", children }: CollapseProps) {
  return (
    <div
      id={id}
      aria-hidden={!open}
      inert={!open}
      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="min-h-0 overflow-hidden">
        <div className={className}>{children}</div>
      </div>
    </div>
  );
}
