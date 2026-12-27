import * as React from "react";
import { cn } from "@/lib/utils";

const Card = ({ className, ...p }: React.ComponentProps<"div">) => (
  <div className={cn("rounded-lg border bg-card text-card-foreground", className)} {...p} />
);
const CardHeader = ({ className, ...p }: React.ComponentProps<"div">) => (
  <div className={cn("flex flex-col gap-1 p-5 pb-3", className)} {...p} />
);
const CardTitle = ({ className, ...p }: React.ComponentProps<"h3">) => (
  <h3 className={cn("text-base font-semibold leading-tight", className)} {...p} />
);
const CardDescription = ({ className, ...p }: React.ComponentProps<"p">) => (
  <p className={cn("text-sm text-muted-foreground", className)} {...p} />
);
const CardContent = ({ className, ...p }: React.ComponentProps<"div">) => (
  <div className={cn("p-5 pt-2", className)} {...p} />
);
export { Card, CardHeader, CardTitle, CardDescription, CardContent };
