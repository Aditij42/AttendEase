
"use client"

import * as React from "react"
import Image from "next/image"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { teachers, saveData } from "@/lib/data"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import { User, Mail, Camera, Trophy, PersonStanding, Edit } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import type { Teacher } from "@/lib/types"

export default function ProfilePage() {
  const role = "teacher"
  
  const [user, setUser] = React.useState<Teacher | null>(null);
  
  const [editedUser, setEditedUser] = React.useState<Teacher | null>(null);
  const [isAvatarDialogOpen, setIsAvatarDialogOpen] = React.useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false)
  
  const { toast } = useToast()
  
  React.useEffect(() => {
    try {
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        if (parsedUser && parsedUser.id.startsWith('t')) {
          setUser(parsedUser);
          setEditedUser(parsedUser);
        } else {
          setUser(teachers[0]);
          setEditedUser(teachers[0]);
        }
      } else {
        setUser(teachers[0]);
        setEditedUser(teachers[0]);
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error)
      setUser(teachers[0]);
      setEditedUser(teachers[0]);
    }
  }, []);

  const getAvatarId = (gender?: 'Male' | 'Female' | 'Other') => {
    return gender === 'Female' ? 'avatar-female' : 'avatar-male';
  }

  const [currentAvatarId, setCurrentAvatarId] = React.useState(getAvatarId(user?.gender));
  const [selectedAvatarId, setSelectedAvatarId] = React.useState(currentAvatarId)
  
  React.useEffect(() => {
    if (user) {
      const avatarId = getAvatarId(user.gender);
      setCurrentAvatarId(avatarId);
      setSelectedAvatarId(avatarId);
    }
  }, [user]);

  const avatarImage = PlaceHolderImages.find(p => p.id === currentAvatarId)
  const avatarOptions = PlaceHolderImages;

  const handleProfileUpdate = (updatedUser: Teacher) => {
    const dataIndex = teachers.findIndex(t => t.id === updatedUser.id)
    
    if (dataIndex !== -1) {
        teachers[dataIndex] = updatedUser;
    } else {
        const existingIndex = teachers.findIndex(t => t.id === updatedUser.id);
        if (existingIndex === -1) {
          teachers.unshift(updatedUser);
        }
    }
    
    setUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    saveData();
  }


  const handleAvatarSave = () => {
    if (!editedUser) return;

    const newGender = selectedAvatarId === 'avatar-female' ? 'Female' : 'Male';
    const updatedUser = {...editedUser, gender: newGender };
    
    handleProfileUpdate(updatedUser);

    setCurrentAvatarId(selectedAvatarId);
    toast({
      title: "Profile Updated",
      description: "Your profile picture has been changed.",
    })
    setIsAvatarDialogOpen(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editedUser) return;
    const { name, value } = e.target;
    const parsedValue = name === 'experience' ? parseInt(value) : value;
    setEditedUser(prev => prev ? ({...prev, [name]: parsedValue}) : null);
  }

  const handleSelectChange = (value: 'Male' | 'Female' | 'Other') => {
    if (!editedUser) return;
    setEditedUser(prev => prev ? ({...prev, gender: value}) : null);
  }


  const handleEditSave = () => {
    if (!editedUser) return;
    handleProfileUpdate(editedUser);
    toast({
      title: "Profile Saved",
      description: "Your profile details have been updated.",
    })
    setIsEditDialogOpen(false)
  }

  const handleOpenEditDialog = () => {
    setEditedUser(user);
    setIsEditDialogOpen(true);
  }

  if (!user || !editedUser) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
        <p className="text-muted-foreground">View and manage your profile details.</p>
      </div>
      <Card>
        <CardHeader className="flex flex-col items-center text-center">
           <Dialog open={isAvatarDialogOpen} onOpenChange={setIsAvatarDialogOpen}>
            <DialogTrigger asChild>
              <div className="relative group cursor-pointer">
                <Avatar className="h-24 w-24 mb-4 bg-muted-foreground/20 p-2">
                  {avatarImage && <AvatarImage src={avatarImage.imageUrl} alt={user.name} />}
                  <AvatarFallback className="text-3xl bg-transparent">
                    <User className="h-16 w-16 text-muted-foreground" />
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
              <div className="grid grid-cols-2 gap-4 py-4 place-items-center">
                {avatarOptions.map(option => (
                  <div 
                    key={option.id} 
                    className={cn(
                      "relative rounded-full overflow-hidden cursor-pointer border-4 h-24 w-24 flex items-center justify-center p-2 bg-muted-foreground/10",
                      selectedAvatarId === option.id ? "border-primary" : "border-transparent"
                    )}
                    onClick={() => setSelectedAvatarId(option.id)}
                  >
                    <Image 
                      src={option.imageUrl} 
                      alt={option.description}
                      width={60}
                      height={60}
                      className="aspect-square object-cover invert-0 dark:invert" 
                    />
                  </div>
                ))}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAvatarDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAvatarSave}>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <CardTitle className="text-2xl">{user.name}</CardTitle>
          <CardDescription>
            <Badge variant={"default"} className="capitalize">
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
             <div className="flex items-center gap-4">
              <Trophy className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium">{user.experience} years of experience</span>
            </div>
          </div>
        </CardContent>
         <CardFooter className="justify-center">
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline" onClick={handleOpenEditDialog}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Profile
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Your Profile</DialogTitle>
                        <DialogDescription>
                            Make changes to your profile details below.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Name</Label>
                            <Input id="name" name="name" value={editedUser.name} onChange={handleInputChange} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="email" className="text-right">Email</Label>
                            <Input id="email" name="email" type="email" value={editedUser.email} onChange={handleInputChange} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="gender" className="text-right">Gender</Label>
                             <Select onValueChange={handleSelectChange} value={editedUser.gender}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Select gender" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Male">Male</SelectItem>
                                    <SelectItem value="Female">Female</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="experience" className="text-right">Experience</Label>
                            <Input id="experience" name="experience" type="number" value={editedUser.experience} onChange={handleInputChange} className="col-span-3" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleEditSave}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </CardFooter>
      </Card>
    </div>
  )
}
