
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
import { students, subjects, attendanceRecords, enrollments } from "@/lib/data"
import { format, subDays, getDay } from "date-fns"

export default function StudentDashboard() {
  const student = students[0]
  
  const studentSubjects = enrollments
    .filter(e => e.studentId === student.id)
    .map(e => subjects.find(s => s.id === e.subjectId))
    .filter((s): s is NonNullable<typeof s> => s !== undefined)
    .sort((a,b) => a.name.localeCompare(b.name));

  const getAttendancePercentage = (subjectId: string) => {
    const subjectRecords = attendanceRecords.filter(r => r.studentId === student.id && r.subjectId === subjectId && r.status !== 'unmarked');
    if (subjectRecords.length === 0) return 0;
    const presentCount = subjectRecords.filter(r => r.status === 'present').length;
    return Math.round((presentCount / subjectRecords.length) * 100);
  }

  const getDailyAttendance = (subjectId: string) => {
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

  return (
     <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Welcome, {student.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">Here is your attendance overview.</p>
        </div>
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
                                    <CardTitle>{subject.name}</CardTitle>
                                    <CardDescription className="text-left mt-1">Your attendance summary for this subject.</CardDescription>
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
                                         const isSunday = getDay(record.date) === 0;
                                         return (
                                             <div key={record.date.toISOString()} className="flex flex-col items-center">
                                                 <div className="text-xs text-muted-foreground">{format(record.date, 'dd')}</div>
                                                 <div className={cn("text-xs text-muted-foreground mb-1", isSunday && "text-primary/80 font-semibold")}>{format(record.date, 'EEE')}</div>
                                                  <Badge 
                                                    variant={isSunday ? 'outline' : (record.status === 'present' ? 'default' : record.status === 'absent' ? 'destructive' : 'secondary')} 
                                                    className={cn("w-full justify-center h-6", 
                                                        !isSunday && record.status === 'present' ? 'bg-green-500' : '',
                                                        isSunday && 'border-primary/30 text-primary/80'
                                                    )}
                                                  >
                                                    {isSunday ? 'H' : (record.status === 'present' ? 'P' : record.status === 'absent' ? 'A' : '-')}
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
            You are not enrolled in any subjects yet.
        </p>
      )}
    </div>
  )
}
