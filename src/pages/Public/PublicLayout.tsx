import type { ReactNode } from 'react';

/** The reading column of the guest and own-page screens. The rail comes from the app frame. */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[760px]">{children}</div>;
}
