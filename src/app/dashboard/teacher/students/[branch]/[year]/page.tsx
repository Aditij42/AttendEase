"use client";

import Link from "next/link";
import * as React from "react";
import {
  Card,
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

const sections: Record<string, string[]> = {
    CE: ["A", "B"],
    ETC: ["E"],
    ME: ["D"]
}

export default function YearPage({ params: paramsPromise }: { params: Promise<{ branch: string, year: string }> }) {
  const params = React.use(paramsPromise);
  const branchCode = params.branch.toUpperCase();
  const branchName = branches[branchCode] || "Unknown Branch";
  const branchSections = sections[branchCode] || [];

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
                <BreadcrumbLink asChild>
                    <Link href={`/dashboard/teacher/students/${params.branch}`}>{branchName}</Link>
                </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                <BreadcrumbPage>Year {params.year}</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
      <div>
        <h1 className="text-3xl font-bold font-headline">Select a Section</h1>
        <p className="text-muted-foreground">Choose a section to view students in Year {params.year} of {branchName}.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {branchSections.map((section) => (
          <Link key={section} href={`/dashboard/teacher/students/${params.branch}/${params.year}/${section.toLowerCase()}`}>
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Section {section}</CardTitle>
                </div>
                 <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
            </Card>
          </Link>
        ))}
        {branchSections.length === 0 && (
            <p>No sections found for this branch.</p>
        )}
      </div>
    </div>
  )
}
