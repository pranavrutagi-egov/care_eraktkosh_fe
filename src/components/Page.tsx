import { ReactNode } from "react";

import { cn } from "@/lib/utils";

import PageHeadTitle from "@/components/PageHeadTitle";

type PageProps = {
  title: string;
  componentRight?: ReactNode;
  className?: string;
  children: ReactNode;
};

/**
 * Mirror of core's Page + PageTitle (Common/Page.tsx, Common/PageTitle.tsx).
 * Horizontal padding comes from core's AppShell, so there is none here.
 */
export default function Page({
  title,
  componentRight,
  className,
  children,
}: PageProps) {
  return (
    <div className={cn("care-eraktkosh-container py-4", className)}>
      <PageHeadTitle title={title} />
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-2 *:min-w-0">
          <h2 className="text-2xl leading-tight">{title}</h2>
          {componentRight}
        </div>
      </div>
      {children}
    </div>
  );
}
