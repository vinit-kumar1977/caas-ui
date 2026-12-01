import React from "react";
import { Link, useLocation } from "react-router-dom";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const BreadcrumbSec = ({ breadcrumbData = [] }) => {
  const { pathname } = useLocation();

  if (!breadcrumbData.length) return null;

  return (
    <Breadcrumb className="mt-0.5">
      <BreadcrumbList className="gap-0.5 sm:text-[10px] text-[10px] font-medium text-green-500">
        {breadcrumbData.map((data, index) => {
          const isLastItem = index === breadcrumbData.length - 1;
          const isActive = pathname === data.href || isLastItem;

          return (
            <React.Fragment key={`${data.href}-${index}`}>
              <BreadcrumbItem>
                {isActive ? (
                  <span
                    aria-current="page"
                    className="font-bold text-primary"
                  >
                    {data.label}
                  </span>
                ) : (
                  <Link
                    to={data.href}
                    className="cursor-pointer transition-colors hover:text-primary"
                  >
                    {data.label}
                  </Link>
                )}
              </BreadcrumbItem>

              {!isLastItem && (
                <BreadcrumbSeparator className="text-slate-300 [&>svg]:h-3 [&>svg]:w-3" />
              )}
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default BreadcrumbSec;