
"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LabelList,
  RadialBarChart,
  RadialBar,
} from "recharts"
import { students, subjects, attendanceRecords, enrollments } from "@/lib/data"
import { BookOpen } from "lucide-react"

const student = students[0]

export default function StudentDashboard() {
  const studentEnrollments = enrollments.filter(e => e.subjectId && e.studentId === student.id);
  const studentSubjects = subjects.filter(s => studentEnrollments.some(e => e.subjectId === s.id));
  
  const subjectAttendance = studentSubjects.map(subject => {
    const records = attendanceRecords.filter(r => r.studentId === student.id && r.subjectId === subject.id);
    const presentCount = records.filter(r => r.status === 'present').length;
    const totalCount = records.length;
    const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;
    return {
      ...subject,
      percentage,
      presentCount,
      totalCount,
    }
  });

  const overallPresent = subjectAttendance.reduce((sum, s) => sum + s.presentCount, 0);
  const overallTotal = subjectAttendance.reduce((sum, s) => sum + s.totalCount, 0);
  const overallPercentage = overallTotal > 0 ? Math.round((overallPresent / overallTotal) * 100) : 0;
  
  const chartData = [{ month: "Total", attendance: overallPercentage, fill: "hsl(var(--primary))" }];
  const chartConfig = {
    attendance: {
      label: "Attendance",
    },
  } satisfies ChartConfig

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Welcome, {student.name.split(' ')[0]}!</h1>
        <p className="text-muted-foreground">Here is your attendance summary.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Overall Attendance</CardTitle>
            <CardDescription>Your combined attendance across all subjects.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ChartContainer
                config={chartConfig}
                className="mx-auto aspect-square h-[200px]"
              >
                <RadialBarChart
                  data={chartData}
                  startAngle={90}
                  endAngle={-270}
                  innerRadius="70%"
                  outerRadius="100%"
                  barSize={24}
                >
                  <RadialBar
                    dataKey="attendance"
                    background
                  />
                   <g className="text-center">
                    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-foreground text-4xl font-bold">
                      {overallPercentage}%
                    </text>
                  </g>
                </RadialBarChart>
              </ChartContainer>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Subject-wise Breakdown</CardTitle>
            <CardDescription>Attendance percentage for each of your subjects.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {subjectAttendance.map(subject => (
              <div key={subject.id} className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <p className="font-medium flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    {subject.name}
                  </p>
                  <p className="text-lg font-bold tabular-nums">{subject.percentage}%</p>
                </div>
                <Progress value={subject.percentage} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
