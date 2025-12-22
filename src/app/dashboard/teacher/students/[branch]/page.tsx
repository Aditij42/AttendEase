"use client"

import Link from "next/link";
import * as React from "react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ChevronRight } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"


const branches: Record<string, string> = {
    CE: "Computer Engineering",
    ETC: "Electronics & Telecommunication",
    ME: "Mechanical Engineering",
}

export default function BranchPage({ params: paramsPromise }: { params: Promise<{ branch: string }> }) {
  const params = React.use(paramsPromise)
  const branchName = branches[params.branch.toUpperCase()] || "Unknown Branch";
  const years = [1, 2, 3, 4];

  return (
    <div className="flex flex-col gap-6">
        <Breadcrumb>
            <BreadcrumbList>
                <BreadcrumbItem>
                <BreadcrumbLink asChild>
                    <Link href="/dashboard/teacher/students">Branches</Link>
                </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                <BreadcrumbPage>{branchName}</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
      <div>
        <h1 className="text-3xl font-bold font-headline">Select a Year for {branchName}</h1>
        <p className="text-muted-foreground">Choose a year to view sections.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {years.map((year) => (
          <Link key={year} href={`/dashboard/teacher/students/${params.branch}/${year}`}>
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Year {year}</CardTitle>
                </div>
                 <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
