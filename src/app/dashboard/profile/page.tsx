"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { teachers, students } from "@/lib/data"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import { User, Mail, GraduationCap, Shield } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function ProfilePage() {
  const pathname = usePathname()
  const isTeacher = pathname.startsWith("/dashboard/teacher")
  const role = isTeacher ? "teacher" : "student"
  const user = isTeacher ? teachers[0] : students[0]
  const avatarImage = PlaceHolderImages.find(p => p.id === `${role}-avatar`)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
        <p className="text-muted-foreground">View and manage your profile details.</p>
      </div>
      <Card>
        <CardHeader className="flex flex-col items-center text-center">
          <Avatar className="h-24 w-24 mb-4">
            {avatarImage && <AvatarImage src={avatarImage.imageUrl} alt={user.name} />}
            <AvatarFallback className="text-3xl">
              {user.name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <CardTitle className="text-2xl">{user.name}</CardTitle>
          <CardDescription>
            <Badge variant={isTeacher ? "default" : "secondary"} className="capitalize">
              {role}
            </Badge>
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-4 max-w-md mx-auto">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <User className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium">{user.name}</span>
            </div>
            <div className="flex items-center gap-4">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium text-muted-foreground">{user.email}</span>
            </div>
            {!isTeacher && 'branch' in user && (
              <>
                 <div className="flex items-center gap-4">
                  <GraduationCap className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">{user.branch} - Year {user.year}</span>
                </div>
                 <div className="flex items-center gap-4">
                  <Shield className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">Section {user.section}</span>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
