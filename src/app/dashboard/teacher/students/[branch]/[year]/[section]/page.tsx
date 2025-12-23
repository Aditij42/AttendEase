
"use client"

import * as React from "react"
import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { students as allStudents, saveData } from "@/lib/data"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import { User, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import type { Student } from "@/lib/types"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

const branches: Record<string, string> = {
    ce: "Computer Engineering",
    etc: "Electronics & Telecommunication",
    me: "Mechanical Engineering",
}

export default function SectionPage({ params: paramsPromise }: { params: Promise<{ branch: string, year: string, section: string }> }) {
  const params = React.use(paramsPromise)
  
  const getFilteredStudents = React.useCallback(() => {
    return allStudents.filter(s => 
      s.branch.toLowerCase() === params.branch.toLowerCase() && 
      s.year === parseInt(params.year) &&
      s.section.toLowerCase() === params.section.toLowerCase()
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [params]);

  const [students, setStudents] = React.useState<Student[]>(getFilteredStudents);
  const { toast } = useToast();

  React.useEffect(() => {
    // This effect ensures the student list is up-to-date if the underlying data changes
    setStudents(getFilteredStudents());
  }, [allStudents, params, getFilteredStudents]);

  const branchCode = params.branch.toLowerCase();
  const branchName = branches[branchCode] || "Unknown Branch";

  const handleRemoveStudent = (studentId: string) => {
    const studentToRemove = students.find(s => s.id === studentId);
    
    const dataIndex = allStudents.findIndex(s => s.id === studentId);
    if(dataIndex > -1) {
        allStudents.splice(dataIndex, 1);
        saveData();
    }

    setStudents(prev => prev.filter(s => s.id !== studentId));
     
    if (studentToRemove) {
      toast({
        title: "Student Removed",
        description: `${studentToRemove.name} has been removed.`,
      });
    }
  };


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
                    <BreadcrumbLink asChild>
                        <Link href={`/dashboard/teacher/students/${params.branch}/${params.year}`}>Year {params.year}</Link>
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbPage>Section {params.section.toUpperCase()}</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
      
       <div>
        <h1 className="text-3xl font-bold font-headline">Students</h1>
        <p className="text-muted-foreground">
            {branchName} - Year {params.year} - Section {params.section.toUpperCase()}
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All Students</CardTitle>
          <CardDescription>A list of all students in this section who have registered.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={PlaceHolderImages.find(p => p.id === (student.gender === 'Female' ? 'avatar-female' : 'avatar-male'))?.imageUrl} alt={student.name} />
                        <AvatarFallback>
                          <User />
                        </AvatarFallback>
                      </Avatar>
                      {student.name}
                    </TableCell>
                    <TableCell>{student.email}</TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="icon" onClick={() => handleRemoveStudent(student.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                        <span className="sr-only">Remove</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
           {students.length === 0 && (
            <div className="text-center text-muted-foreground py-12">
                No students have registered in this section yet.
            </div>
           )}
        </CardContent>
      </Card>
    </div>
  )
}
