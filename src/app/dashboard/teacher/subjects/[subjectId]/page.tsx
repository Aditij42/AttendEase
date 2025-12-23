
"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon, Check, X, User } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { subjects, students, attendanceRecords as allRecords, enrollments, saveData } from "@/lib/data"
import type { AttendanceStatus, AttendanceRecord } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export default function AttendancePage({ params: paramsPromise }: { params: Promise<{ subjectId: string }> }) {
  const params = React.use(paramsPromise)
  const [date, setDate] = React.useState<Date | undefined>(new Date())
  const subject = subjects.find(s => s.id === params.subjectId);
  const { toast } = useToast()

  const [attendance, setAttendance] = React.useState<Record<string, AttendanceStatus>>({});

  const enrolledStudents = React.useMemo(() => {
    return enrollments
      .filter(e => e.subjectId === params.subjectId)
      .map(e => students.find(s => s.id === e.studentId))
      .filter((s): s is NonNullable<typeof s> => s !== undefined)
      .sort((a,b) => a.name.localeCompare(b.name));
  }, [params.subjectId, enrollments, students]);


  React.useEffect(() => {
    if (date) {
      const dateString = format(date, "yyyy-MM-dd");
      const recordsForDate = allRecords.filter(
        r => r.subjectId === params.subjectId && r.date === dateString
      );
      
      const initialAttendance = enrolledStudents.reduce((acc, student) => {
        const record = recordsForDate.find(r => r.studentId === student.id);
        acc[student.id] = record?.status || 'unmarked';
        return acc;
      }, {} as Record<string, AttendanceStatus>);

      // If no records found for a new subject, initialize with unmarked
      if (recordsForDate.length === 0) {
        enrolledStudents.forEach(student => {
          initialAttendance[student.id] = 'unmarked';
        });
      }

      setAttendance(initialAttendance);
    }
  }, [date, params.subjectId, enrolledStudents, allRecords]);


  if (!subject) {
    return <div>Subject not found</div>
  }

  const handleAttendanceChange = (studentId: string, status: AttendanceStatus) => {
    setAttendance(prev => ({...prev, [studentId]: status}));
  }

  const handleSave = () => {
    if (!date) return;
    const dateString = format(date, "yyyy-MM-dd");

    Object.entries(attendance).forEach(([studentId, status]) => {
        if (status !== 'unmarked') {
            const recordIndex = allRecords.findIndex(
                r => r.studentId === studentId && r.subjectId === params.subjectId && r.date === dateString
            );

            if (recordIndex !== -1) {
                // Update existing record
                allRecords[recordIndex].status = status;
            } else {
                // Create new record
                const newRecord: AttendanceRecord = {
                    studentId,
                    subjectId: params.subjectId,
                    date: dateString,
                    status,
                };
                allRecords.push(newRecord);
            }
        }
    });
    
    saveData();
    
    toast({
      title: "Attendance Saved",
      description: `Attendance for ${subject.name} on ${date ? format(date, "PPP") : ''} has been saved.`,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">{subject.name}</h1>
        <p className="text-muted-foreground">Mark attendance for your students.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Mark Attendance</CardTitle>
          <CardDescription>Select a date and mark each student as present or absent.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-[280px] justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={{ after: new Date() }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enrolledStudents.length > 0 ? (
                  enrolledStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium flex items-center gap-3">
                        <User className="w-5 h-5 text-muted-foreground" />
                        {student.name}
                      </TableCell>
                      <TableCell className="text-center">
                        <RadioGroup 
                          defaultValue={attendance[student.id] || 'unmarked'}
                          value={attendance[student.id] || 'unmarked'}
                          onValueChange={(value) => handleAttendanceChange(student.id, value as AttendanceStatus)}
                          className="flex justify-center gap-8"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="present" id={`present-${student.id}`} className="text-green-600 border-green-600"/>
                            <Label htmlFor={`present-${student.id}`} className="flex items-center gap-2 cursor-pointer text-green-600">
                              <Check className="h-4 w-4" /> Present
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="absent" id={`absent-${student.id}`} className="text-red-600 border-red-600"/>
                            <Label htmlFor={`absent-${student.id}`} className="flex items-center gap-2 cursor-pointer text-red-600">
                              <X className="h-4 w-4" /> Absent
                            </Label>
                          </div>
                        </RadioGroup>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={2} className="h-24 text-center">
                      No students enrolled in this subject yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          {enrolledStudents.length > 0 && (
            <div className="flex justify-end">
              <Button onClick={handleSave}>Save Attendance</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
