import { ChevronRight, ArrowLeft } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";

export interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <>
      {/* Desktop breadcrumbs */}
      <Breadcrumb className="hidden md:flex">
        <BreadcrumbList>
          {items.map((item, index) => (
            <div key={item.href} className="flex items-center">
              <BreadcrumbItem>
                {index === items.length - 1 ? (
                  <span className="font-medium">{item.label}</span>
                ) : (
                  <BreadcrumbLink asChild>
                    <a href={item.href}>{item.label}</a>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {index < items.length - 1 && (
                <BreadcrumbSeparator>
                  <ChevronRight className="h-4 w-4" />
                </BreadcrumbSeparator>
              )}
            </div>
          ))}
        </BreadcrumbList>
      </Breadcrumb>

      {/* Mobile back button */}
      <div className="md:hidden">
        {items.length > 1 && (
          <Button variant="ghost" size="sm" onClick={() => window.history.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {items[items.length - 1].label}
          </Button>
        )}
      </div>
    </>
  );
}

