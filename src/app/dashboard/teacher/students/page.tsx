import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ChevronRight } from "lucide-react";

const branches = [
    { name: "Computer Engineering", code: "CE" },
    { name: "Electronics & Telecommunication", code: "ETC" },
    { name: "Mechanical Engineering", code: "ME" },
]

export default function StudentsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Select a Branch</h1>
        <p className="text-muted-foreground">Choose a branch to view student years.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {branches.map((branch) => (
          <Link key={branch.code} href={`/dashboard/teacher/students/${branch.code.toLowerCase()}`}>
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{branch.name}</CardTitle>
                  <CardDescription>{branch.code}</CardDescription>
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
