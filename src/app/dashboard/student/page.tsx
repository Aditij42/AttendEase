import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { students } from "@/lib/data"

export default function StudentDashboard() {
  const student = students[0]
  return (
     <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Welcome, {student.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">Here is your attendance overview.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Coming Soon</CardTitle>
          <CardDescription>A detailed attendance summary will be available here.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Check back later for updates on your attendance records and performance!</p>
        </CardContent>
      </Card>
    </div>
  )
}
