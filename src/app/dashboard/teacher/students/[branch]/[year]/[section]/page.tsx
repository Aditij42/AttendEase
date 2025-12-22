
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { students as allStudents } from "@/lib/data"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import { User, PlusCircle, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  const avatarImage = PlaceHolderImages.find(p => p.id === 'avatar-male');
  
  const filteredStudents = allStudents.filter(s => 
    s.branch.toLowerCase() === params.branch.toLowerCase() && 
    s.year === parseInt(params.year) &&
    s.section.toLowerCase() === params.section.toLowerCase()
  );

  const [students, setStudents] = React.useState<Student[]>(() => 
    [...filteredStudents].sort((a, b) => a.name.localeCompare(b.name))
  );
  const [newStudentName, setNewStudentName] = React.useState("");
  const [newStudentEmail, setNewStudentEmail] = React.useState("");
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const { toast } = useToast();

  const branchCode = params.branch.toLowerCase();
  const branchName = branches[branchCode] || "Unknown Branch";

  const handleAddStudent = () => {
    if (newStudentName.trim() && newStudentEmail.trim()) {
      const newStudent: Student = {
        id: `s${allStudents.length + students.length + 1}`,
        name: newStudentName,
        email: newStudentEmail,
        branch: params.branch.toUpperCase() as 'CE' | 'ETC' | 'ME',
        year: parseInt(params.year),
        section: params.section.toUpperCase(),
        gender: 'Other'
      };
      // Mutate the global array
      allStudents.push(newStudent)
      setStudents(prev => [...prev, newStudent].sort((a, b) => a.name.localeCompare(b.name)));
      
      toast({
        title: "Student Added",
        description: `${newStudent.name} has been added to this section.`,
      });
      setNewStudentName("");
      setNewStudentEmail("");
      setIsDialogOpen(false);
    } else {
      toast({
        variant: "destructive",
        title: "Invalid Input",
        description: "Please enter both name and email for the student.",
      });
    }
  };

  const handleRemoveStudent = (studentId: string) => {
    const studentToRemove = students.find(s => s.id === studentId);
    
    // Find and remove from the global array
    const dataIndex = allStudents.findIndex(s => s.id === studentId);
    if(dataIndex > -1) {
        allStudents.splice(dataIndex, 1);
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
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>All Students</CardTitle>
            <CardDescription>A list of all students in this section.</CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1">
                <PlusCircle className="h-4 w-4" />
                Add Student
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add a New Student</DialogTitle>
                <DialogDescription>
                  Enter the details for the new student below. They will be added to this section.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Name
                  </Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Jane Doe" 
                    className="col-span-3"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="email" className="text-right">
                    Email
                  </Label>
                  <Input 
                    id="email" 
                    type="email"
                    placeholder="e.g. jane.d@university.edu" 
                    className="col-span-3"
                    value={newStudentEmail}
                    onChange={(e) => setNewStudentEmail(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAddStudent}>Add Student</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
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
                No students found in this section.
            </div>
           )}
        </CardContent>
      </Card>
    </div>
  )
}
