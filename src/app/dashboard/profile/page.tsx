"use client"

import * as React from "react"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { teachers, students } from "@/lib/data"
import { PlaceHolderImages, type ImagePlaceholder } from "@/lib/placeholder-images"
import { User, Mail, GraduationCap, Shield, Camera, Trophy, PersonStanding } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

export default function ProfilePage() {
  const pathname = usePathname()
  
  // This logic now correctly identifies the role even on the profile page.
  const isTeacher = !pathname.startsWith("/dashboard/student")
  const role = isTeacher ? "teacher" : "student"
  const user = isTeacher ? teachers[0] : students[0]

  const [currentAvatarId, setCurrentAvatarId] = React.useState(`${role}-avatar-1`)
  const [selectedAvatarId, setSelectedAvatarId] = React.useState(currentAvatarId)
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  
  const { toast } = useToast()

  const avatarImage = PlaceHolderImages.find(p => p.id === currentAvatarId)
  const avatarOptions = PlaceHolderImages.filter(p => p.id.startsWith(role))

  const handleSave = () => {
    setCurrentAvatarId(selectedAvatarId)
    toast({
      title: "Profile Updated",
      description: "Your profile picture has been changed.",
    })
    setIsDialogOpen(false)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
        <p className="text-muted-foreground">View and manage your profile details.</p>
      </div>
      <Card>
        <CardHeader className="flex flex-col items-center text-center">
           <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <div className="relative group cursor-pointer">
                <Avatar className="h-24 w-24 mb-4">
                  {avatarImage && <AvatarImage src={avatarImage.imageUrl} alt={user.name} />}
                  <AvatarFallback className="text-3xl">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="h-8 w-8 text-white" />
                </div>
              </div>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Change Profile Picture</DialogTitle>
                <DialogDescription>
                  Select a new avatar from the options below.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-3 gap-4 py-4">
                {avatarOptions.map(option => (
                  <div 
                    key={option.id} 
                    className={cn(
                      "relative rounded-full overflow-hidden cursor-pointer border-4",
                      selectedAvatarId === option.id ? "border-primary" : "border-transparent"
                    )}
                    onClick={() => setSelectedAvatarId(option.id)}
                  >
                    <Image 
                      src={option.imageUrl} 
                      alt={option.description}
                      width={100}
                      height={100}
                      className="aspect-square object-cover" 
                    />
                  </div>
                ))}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleSave}>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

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
            <div className="flex items-center gap-4">
                <PersonStanding className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">{user.gender}</span>
            </div>
             {isTeacher && 'experience' in user && (
              <div className="flex items-center gap-4">
                <Trophy className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">{user.experience} years of experience</span>
              </div>
            )}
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
