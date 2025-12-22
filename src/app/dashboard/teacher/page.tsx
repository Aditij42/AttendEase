"use client"

import * as React from "react"
import Link from "next/link"
import { PlusCircle, ArrowRight } from "lucide-react"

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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { subjects, teachers, attendanceRecords } from "@/lib/data"
import type { Subject } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { Progress } from "@/components/ui/progress"

export default function TeacherDashboard() {
  const teacher = teachers[0]
  // Use a state to trigger re-render, but the source of truth is now the imported array
  const [subjectCount, setSubjectCount] = React.useState(subjects.length)
  const [newSubjectName, setNewSubjectName] = React.useState("")
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  const { toast } = useToast()

  const handleCreateSubject = () => {
    if (newSubjectName.trim()) {
      const newSubject: Subject = {
        id: `sub${subjects.length + 1}`,
        name: newSubjectName.trim(),
        code: `CS${Math.floor(Math.random() * 300) + 100}`
      }
      // Directly mutate the imported array
      subjects.push(newSubject)
      setSubjectCount(subjects.length) // Trigger re-render

      toast({
        title: "Subject Created",
        description: `"${newSubject.name}" has been added to your subjects.`,
      });
      setNewSubjectName("")
      setIsDialogOpen(false)
    } else {
       toast({
        variant: "destructive",
        title: "Invalid Name",
        description: "Please enter a valid name for the subject.",
      });
    }
  }
  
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
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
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
              <Button onClick={handleCreateSubject}>Create Subject</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {subjects.map((subject) => {
          const attendancePercentage = getAttendancePercentage(subject.id);
          return (
            <Card key={subject.id} className="flex flex-col">
              <CardHeader>
                <CardDescription>{subject.code}</CardDescription>
                <CardTitle>{subject.name}</CardTitle>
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
         {subjects.length === 0 && (
            <p className="text-muted-foreground col-span-full text-center py-12">
                No subjects created yet.
            </p>
        )}
      </div>
    </div>
  )
}
