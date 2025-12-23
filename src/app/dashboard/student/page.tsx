
"use client"

import * as React from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { students, subjects, attendanceRecords, enrollments, saveData, loadData } from "@/lib/data"
import type { Student } from "@/lib/types"
import { format, subDays, getDay } from "date-fns"
import { Button } from "@/components/ui/button"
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
import { useToast } from "@/hooks/use-toast"
import { PlusCircle } from "lucide-react"

export default function StudentDashboard() {
  const [student, setStudent] = React.useState<Student | null>(null);
  const [loading, setLoading] = React.useState(true);
  const { toast } = useToast()
  
  React.useEffect(() => {
    loadData();
    try {
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        if (parsedUser && parsedUser.id.startsWith('s')) {
          setStudent(parsedUser);
        } else {
          // Fallback if user in localstorage is not a student
          setStudent(students[0]);
        }
      } else {
         setStudent(students[0]);
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error)
      setStudent(students[0]);
    } finally {
      setLoading(false);
    }
  }, []);

  const studentEnrollments = React.useMemo(() => {
    if (!student) return [];
    return enrollments.filter(e => e.studentId === student.id);
  }, [student]);

  const [isJoinDialogOpen, setIsJoinDialogOpen] = React.useState(false);
  const [subjectCode, setSubjectCode] = React.useState("");
  

  const studentSubjects = React.useMemo(() => {
    if (!student) return [];
    return studentEnrollments
      .map(e => subjects.find(s => s.id === e.subjectId))
      .filter((s): s is NonNullable<typeof s> => s !== undefined)
      .sort((a,b) => a.name.localeCompare(b.name));
  }, [student, studentEnrollments]);

  const getAttendancePercentage = (subjectId: string) => {
    if (!student) return 0;
    const allSubjectRecords = attendanceRecords.filter(r => r.studentId === student.id && r.subjectId === subjectId);
    const markedRecords = allSubjectRecords.filter(r => r.status === 'present' || r.status === 'absent');
    if (markedRecords.length === 0) return 100;
    const presentCount = markedRecords.filter(r => r.status === 'present').length;
    return Math.round((presentCount / markedRecords.length) * 100);
  }

  const getDailyAttendance = (subjectId: string) => {
    if (!student) return [];
    const today = new Date();
    const days = Array.from({ length: 30 }).map((_, i) => subDays(today, 29 - i));
    
    const records = days.map(day => {
        const dateString = format(day, "yyyy-MM-dd");
        const record = attendanceRecords.find(r => 
            r.studentId === student.id && 
            r.subjectId === subjectId && 
            r.date === dateString
        );
        return {
            date: day,
            status: record?.status || 'unmarked'
        };
    });
    return records;
  }

  const handleJoinSubject = () => {
    if (!student) return;
    const code = subjectCode.trim().toUpperCase();
    if (!code) {
      toast({ variant: "destructive", title: "Invalid Code", description: "Subject code cannot be empty." });
      return;
    }

    const subjectToJoin = subjects.find(s => s.code.toUpperCase() === code);

    if (!subjectToJoin) {
      toast({ variant: "destructive", title: "Subject Not Found", description: "No subject found with that code." });
      return;
    }

    const isAlreadyEnrolled = studentEnrollments.some(e => e.subjectId === subjectToJoin.id);
    if (isAlreadyEnrolled) {
      toast({ variant: "destructive", title: "Already Enrolled", description: `You are already enrolled in ${subjectToJoin.name}.` });
      return;
    }

    const newEnrollment = { studentId: student.id, subjectId: subjectToJoin.id };
    enrollments.push(newEnrollment);
    saveData();
    
    toast({ title: "Successfully Enrolled", description: `You have joined ${subjectToJoin.name}.` });
    setSubjectCode("");
    setIsJoinDialogOpen(false);
    
    // Force a re-render to show the new subject
    setStudent(prev => prev ? {...prev} : null); 
  };
  
  if (loading) {
    return <div className="flex items-center justify-center h-full"><p>Loading dashboard...</p></div>;
  }

  if (!student) {
     return <div className="flex items-center justify-center h-full"><p>Could not load student data.</p></div>;
  }


  return (
     <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Welcome, {student.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">Here is your attendance overview.</p>
        </div>
        <Dialog open={isJoinDialogOpen} onOpenChange={setIsJoinDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1">
              <PlusCircle className="h-4 w-4" />
              Join Subject
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Join a New Subject</DialogTitle>
              <DialogDescription>
                Enter the unique code provided by your teacher to join their subject.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="code" className="text-right">
                  Code
                </Label>
                <Input 
                  id="code" 
                  placeholder="e.g. CS301" 
                  className="col-span-3"
                  value={subjectCode}
                  onChange={(e) => setSubjectCode(e.target.value)}
                  autoCapitalize="characters"
                />
              </div>
            </div>
            <DialogFooter>
               <Button variant="outline" onClick={() => setIsJoinDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleJoinSubject}>Join</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      
      {studentSubjects.length > 0 ? (
        <Accordion type="single" collapsible className="w-full space-y-4">
            {studentSubjects.map(subject => {
                const attendancePercentage = getAttendancePercentage(subject.id);
                const dailyAttendance = getDailyAttendance(subject.id);
                return (
                    <AccordionItem value={subject.id} key={subject.id} className="border-b-0">
                         <Card>
                            <AccordionTrigger className="p-6 hover:no-underline">
                                <div className="w-full">
                                    <CardDescription>{subject.code}</CardDescription>
                                    <CardTitle>{subject.name}</CardTitle>
                                     <div className="space-y-2 mt-4">
                                        <div className="flex justify-between items-baseline">
                                            <p className="text-sm font-medium text-muted-foreground">
                                                Overall Attendance
                                            </p>
                                            <p className="text-lg font-bold">{attendancePercentage}%</p>
                                        </div>
                                        <Progress value={attendancePercentage} />
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                               <div className="px-6 pb-6">
                                 <h4 className="font-semibold mb-2 text-sm">Daily Attendance (Last 30 Days)</h4>
                                 <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                                     {dailyAttendance.map(record => {
                                         return (
                                             <div key={record.date.toISOString()} className="flex flex-col items-center">
                                                 <div className="text-xs text-muted-foreground mb-1">{format(record.date, 'dd')}</div>
                                                  <Badge 
                                                    variant={
                                                        record.status === 'holiday' ? 'outline' :
                                                        record.status === 'present' ? 'default' : 
                                                        record.status === 'absent' ? 'destructive' : 
                                                        'secondary'
                                                    }
                                                    className={cn("w-full justify-center h-6", 
                                                        record.status === 'present' ? 'bg-green-500' : '',
                                                        record.status === 'holiday' && 'border-blue-500/30 text-blue-500 bg-blue-500/10'
                                                    )}
                                                  >
                                                    {
                                                        record.status === 'holiday' ? 'H' :
                                                        record.status === 'present' ? 'P' : 
                                                        record.status === 'absent' ? 'A' : '-'
                                                    }
                                                  </Badge>
                                             </div>
                                         )
                                     })}
                                 </div>
                               </div>
                            </AccordionContent>
                         </Card>
                    </AccordionItem>
                )
            })}
        </Accordion>
      ) : (
         <p className="text-muted-foreground text-center py-12">
            You are not enrolled in any subjects yet. Click "Join Subject" to get started.
        </p>
      )}
    </div>
  )
}
