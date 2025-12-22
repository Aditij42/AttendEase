
"use client"

import * as React from "react"
import Link from "next/link"
import { PlusCircle, ArrowRight, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { subjects, teachers, attendanceRecords, enrollments } from "@/lib/data"
import type { Subject, Teacher } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { Progress } from "@/components/ui/progress"

export default function TeacherDashboard() {
  const [teacher, setTeacher] = React.useState<Teacher>(teachers[0])

  React.useEffect(() => {
    try {
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        if (parsedUser && parsedUser.id.startsWith('t')) {
          setTeacher(parsedUser);
        }
      }
    } catch (error) {
       console.error("Failed to parse user from localStorage", error)
    }
  }, []);
  
  const [currentSubjects, setCurrentSubjects] = React.useState<Subject[]>(subjects);
  const [newSubjectName, setNewSubjectName] = React.useState("")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = React.useState(false)
  const [subjectToDelete, setSubjectToDelete] = React.useState<Subject | null>(null);
  const { toast } = useToast()

  const handleCreateSubject = () => {
    if (newSubjectName.trim()) {
      const newSubject: Subject = {
        id: `sub${subjects.length + 1 + Math.random()}`, // Make ID more unique
        name: newSubjectName.trim(),
        code: `CS${Math.floor(Math.random() * 300) + 100}`
      }
      subjects.push(newSubject)
      setCurrentSubjects([...subjects])

      toast({
        title: "Subject Created",
        description: `"${newSubject.name}" has been added to your subjects.`,
      });
      setNewSubjectName("")
      setIsCreateDialogOpen(false)
    } else {
       toast({
        variant: "destructive",
        title: "Invalid Name",
        description: "Please enter a valid name for the subject.",
      });
    }
  }

  const handleRemoveSubject = (subjectId: string) => {
    const subjectName = subjects.find(s => s.id === subjectId)?.name || 'The subject';

    const subjectIndex = subjects.findIndex(s => s.id === subjectId);
    if (subjectIndex > -1) {
        subjects.splice(subjectIndex, 1);
    }
    
    const enrollmentsToRemove = enrollments.filter(e => e.subjectId === subjectId);
    enrollmentsToRemove.forEach(e_rem => {
        const enrollmentIndex = enrollments.findIndex(e => e.studentId === e_rem.studentId && e.subjectId === e_rem.subjectId);
        if(enrollmentIndex > -1) {
            enrollments.splice(enrollmentIndex, 1);
        }
    })

     const recordsToRemove = attendanceRecords.filter(r => r.subjectId === subjectId);
     recordsToRemove.forEach(r_rem => {
        const recordIndex = attendanceRecords.findIndex(r => r.studentId === r_rem.studentId && r.subjectId === r_rem.subjectId && r.date === r_rem.date);
        if(recordIndex > -1) {
            attendanceRecords.splice(recordIndex, 1);
        }
    });

    setCurrentSubjects([...subjects])

    toast({
        title: "Subject Removed",
        description: `${subjectName} and all its data have been removed.`,
    });
    setSubjectToDelete(null);
  };
  
  const getAttendancePercentage = (subjectId: string) => {
    const subjectRecords = attendanceRecords.filter(r => r.subjectId === subjectId && r.status !== 'unmarked');
    if (subjectRecords.length === 0) return 0;
    const presentCount = subjectRecords.filter(r => r.status === 'present').length;
    return Math.round((presentCount / subjectRecords.length) * 100);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Welcome, {teacher.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">Manage your subjects and mark attendance.</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1">
              <PlusCircle className="h-4 w-4" />
              Create Subject
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a New Subject</DialogTitle>
              <DialogDescription>
                Enter the name for the new subject below.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input 
                  id="name" 
                  placeholder="e.g. Quantum Physics" 
                  className="col-span-3"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
               <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleCreateSubject}>Create Subject</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {currentSubjects.map((subject) => {
          const attendancePercentage = getAttendancePercentage(subject.id);
          return (
            <Card key={subject.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between">
                    <div>
                        <CardDescription>{subject.code}</CardDescription>
                        <CardTitle>{subject.name}</CardTitle>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setSubjectToDelete(subject)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                        <span className="sr-only">Remove Subject</span>
                    </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-grow">
                 <div className="space-y-2">
                    <div className="flex justify-between items-baseline">
                        <p className="text-sm font-medium text-muted-foreground">
                            Overall Attendance
                        </p>
                        <p className="text-lg font-bold">{attendancePercentage}%</p>
                    </div>
                    <Progress value={attendancePercentage} />
                </div>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full">
                  <Link href={`/dashboard/teacher/subjects/${subject.id}`}>
                    Manage Attendance <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          )
        })}
         {currentSubjects.length === 0 && (
            <p className="text-muted-foreground col-span-full text-center py-12">
                No subjects created yet.
            </p>
        )}
      </div>

      <AlertDialog open={!!subjectToDelete} onOpenChange={() => setSubjectToDelete(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the 
                    <span className="font-semibold"> {subjectToDelete?.name} </span> 
                    subject and all associated attendance and enrollment data.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setSubjectToDelete(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => subjectToDelete && handleRemoveSubject(subjectToDelete.id)}>
                    Continue
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
