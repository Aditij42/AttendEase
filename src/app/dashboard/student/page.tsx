"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { students, subjects, attendanceRecords, enrollments } from "@/lib/data"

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

  return (
     <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Welcome, {student.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">Here is your attendance overview.</p>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {studentSubjects.map(subject => {
            const attendancePercentage = getAttendancePercentage(subject.id);
            return (
                <Card key={subject.id}>
                    <CardHeader>
                        <CardTitle>{subject.name}</CardTitle>
                        <CardDescription>Your attendance summary for this subject.</CardDescription>
                    </CardHeader>
                    <CardContent>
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
                </Card>
            )
        })}
        {studentSubjects.length === 0 && (
             <p className="text-muted-foreground col-span-full text-center py-12">
                You are not enrolled in any subjects yet.
            </p>
        )}
      </div>
    </div>
  )
}
