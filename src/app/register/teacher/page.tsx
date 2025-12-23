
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
import { teachers, saveData } from "@/lib/data"
import { useToast } from "@/hooks/use-toast";
import type { Teacher } from "@/lib/types";

const teacherSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    experience: z.coerce.number().min(0, "Experience cannot be negative"),
    gender: z.enum(["Male", "Female", "Other"]),
})

export default function TeacherRegisterPage() {
    const router = useRouter()
    const { toast } = useToast()
    const { register, handleSubmit, control, formState: { errors } } = useForm<z.infer<typeof teacherSchema>>({
        resolver: zodResolver(teacherSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            experience: 0,
        }
    });

    const onSubmit = (data: z.infer<typeof teacherSchema>) => {
        const newTeacher: Teacher = {
            id: `t${teachers.length + 1 + Math.random()}`,
            ...data
        };
        
        teachers.unshift(newTeacher);
        try {
            localStorage.setItem('currentUser', JSON.stringify(newTeacher));
            saveData(); // Save the updated teachers list
        } catch (error) {
            console.error("Could not save user to localStorage", error);
        }
        
        toast({
            title: "Account Created",
            description: "You have been successfully registered.",
        });
        router.push('/dashboard/teacher');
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
          <CardTitle className="text-2xl">Create Teacher Account</CardTitle>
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
                    <Label htmlFor="experience">Experience (years)</Label>
                    <Input id="experience" type="number" {...register("experience")} />
                    {errors.experience && <p className="text-xs text-destructive">{errors.experience.message}</p>}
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
              <Link href="/login/teacher" className="underline">
                Log in
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
