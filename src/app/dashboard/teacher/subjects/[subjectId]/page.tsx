
"use client"

import * as React from "react"
import { format, isValid, parse } from "date-fns"
import { Calendar as CalendarIcon, Check, X, User, ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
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
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { subjects, students, attendanceRecords as allRecords, enrollments, saveData } from "@/lib/data"
import type { AttendanceStatus, AttendanceRecord } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export default function AttendancePage({ params: paramsPromise }: { params: Promise<{ subjectId: string }> }) {
  const params = React.use(paramsPromise)
  const [date, setDate] = React.useState<Date>(new Date())
  const subject = subjects.find(s => s.id === params.subjectId);
  const { toast } = useToast()

  const [day, setDay] = React.useState(() => format(new Date(), "dd"));
  const [month, setMonth] = React.useState(() => format(new Date(), "MM"));
  const [year, setYear] = React.useState(() => format(new Date(), "yyyy"));


  const [attendance, setAttendance] = React.useState<Record<string, AttendanceStatus>>({});

  const enrolledStudents = React.useMemo(() => {
    return enrollments
      .filter(e => e.subjectId === params.subjectId)
      .map(e => students.find(s => s.id === e.studentId))
      .filter((s): s is NonNullable<typeof s> => s !== undefined)
      .sort((a,b) => a.name.localeCompare(b.name));
  }, [params.subjectId]);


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
  }, [date, params.subjectId, enrolledStudents]);


  if (!subject) {
    return <div>Subject not found</div>
  }

  const handleAttendanceChange = (studentId: string, status: AttendanceStatus) => {
    setAttendance(prev => ({...prev, [studentId]: status}));
  }

  const handleDateFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dateString = `${year}-${month}-${day}`;
    const parsedDate = parse(dateString, "yyyy-MM-dd", new Date());

    if (isValid(parsedDate) && parsedDate <= new Date()) {
        setDate(parsedDate);
    } else {
        toast({
            variant: "destructive",
            title: "Invalid Date",
            description: "Please enter a valid date that is not in the future."
        });
    }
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
          <CardDescription>Enter a date and mark each student as present or absent.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleDateFormSubmit} className="flex items-end gap-2">
             <div className="grid gap-1.5">
                <Label htmlFor="day">Day</Label>
                <Input id="day" type="text" placeholder="DD" value={day} onChange={e => setDay(e.target.value)} className="w-20"/>
            </div>
             <div className="grid gap-1.5">
                <Label htmlFor="month">Month</Label>
                <Input id="month" type="text" placeholder="MM" value={month} onChange={e => setMonth(e.target.value)} className="w-20"/>
            </div>
            <div className="grid gap-1.5">
                <Label htmlFor="year">Year</Label>
                <Input id="year" type="text" placeholder="YYYY" value={year} onChange={e => setYear(e.target.value)} className="w-24"/>
            </div>
            <Button type="submit">
                Go to Date <ArrowRight className="ml-2 h-4 w-4"/>
            </Button>
          </form>
          
           <p className="text-sm font-medium text-muted-foreground pt-2">
            Showing records for: <span className="text-foreground">{format(date, "PPP")}</span>
           </p>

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
