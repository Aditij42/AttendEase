import Link from 'next/link';
import { GraduationCap, User, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Logo from '@/components/logo';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-8">
      <div className="text-center mb-12">
        <div className="flex justify-center items-center mb-4">
          <Logo />
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          The simple, intuitive, and powerful way to manage attendance for your educational institution.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <Card className="hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center gap-4 pb-4">
            <div className="bg-primary/10 p-3 rounded-full">
              <GraduationCap className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-headline">For Teachers</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription className="mb-6">
              Create subjects, manage your student roster, and mark attendance with ease. Get started in seconds.
            </CardDescription>
            <Button asChild className="w-full" size="lg">
              <Link href="/login/teacher">
                Teacher Login
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center gap-4 pb-4">
            <div className="bg-primary/10 p-3 rounded-full">
              <User className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-headline">For Students</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription className="mb-6">
              Access your attendance records, view subject-wise percentages, and keep track of your progress.
            </CardDescription>
            <Button asChild className="w-full" size="lg">
              <Link href="/login/student">
                Student Login
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
      <footer className="mt-12 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} AttendEase. Built for the hackathon.</p>
      </footer>
    </main>
  );
}
