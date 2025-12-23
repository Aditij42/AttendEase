
'use client'

import Link from "next/link";
import { useRouter } from 'next/navigation'
import * as React from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Logo from "@/components/logo";
import { ArrowLeft } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { students, saveData } from "@/lib/data"
import { useToast } from "@/hooks/use-toast";
import type { Student } from "@/lib/types";

const studentSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    branch: z.enum(["CE", "ETC", "ME"]),
    year: z.coerce.number().min(1).max(4),
    section: z.string().min(1, "Section is required"),
    gender: z.enum(["Male", "Female", "Other"]),
})

export default function StudentRegisterPage() {
    const router = useRouter()
    const { toast } = useToast()
    const { register, handleSubmit, control, formState: { errors } } = useForm<z.infer<typeof studentSchema>>({
        resolver: zodResolver(studentSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            section: "",
        }
    });

    const onSubmit = (data: z.infer<typeof studentSchema>) => {
        const newStudent: Student = {
            id: `s${students.length + 1 + Math.random()}`,
            ...data
        };
        
        students.unshift(newStudent);
        try {
            localStorage.setItem('currentUser', JSON.stringify(newStudent));
            saveData(); // Save the updated students list
        } catch (error) {
            console.error("Could not save user to localStorage", error);
        }

        toast({
            title: "Account Created",
            description: "You have been successfully registered.",
        });
        router.push('/dashboard/student');
    }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background relative py-12">
       <Button asChild variant="ghost" className="absolute top-8 left-8">
        <Link href="/">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Link>
      </Button>
      <Card className="mx-auto max-w-sm w-full">
        <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
                <Logo />
            </div>
          <CardTitle className="text-2xl">Create Student Account</CardTitle>
          <CardDescription>
            Enter your details below to create your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" {...register("name")} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
             <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register("password")} />
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <div className="grid gap-2">
                    <Label htmlFor="branch">Branch</Label>
                     <Controller
                        control={control}
                        name="branch"
                        render={({ field }) => (
                             <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select branch" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="CE">Computer Eng.</SelectItem>
                                    <SelectItem value="ETC">Electronics & TC</SelectItem>
                                    <SelectItem value="ME">Mechanical Eng.</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.branch && <p className="text-xs text-destructive">{errors.branch.message}</p>}
                </div>
                 <div className="grid gap-2">
                    <Label htmlFor="year">Year</Label>
                     <Controller
                        control={control}
                        name="year"
                        render={({ field }) => (
                            <Select onValueChange={(value) => field.onChange(parseInt(value))} >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select year" />
                                </SelectTrigger>
                                <SelectContent>
                                    {[1, 2, 3, 4].map(year => (
                                        <SelectItem key={year} value={String(year)}>Year {year}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.year && <p className="text-xs text-destructive">{errors.year.message}</p>}
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="section">Section</Label>
                    <Input id="section" {...register("section")} />
                    {errors.section && <p className="text-xs text-destructive">{errors.section.message}</p>}
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Controller
                        control={control}
                        name="gender"
                        render={({ field }) => (
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select gender" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Male">Male</SelectItem>
                                    <SelectItem value="Female">Female</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.gender && <p className="text-xs text-destructive">{errors.gender.message}</p>}
                </div>
            </div>
            
            <Button type="submit" className="w-full mt-2">
              Create Account
            </Button>

            <div className="mt-2 text-center text-sm">
              Already have an account?{" "}
              <Link href="/login/student" className="underline">
                Log in
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
