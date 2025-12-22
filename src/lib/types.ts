export type Subject = {
  id: string;
  name: string;
};

export type Teacher = {
  id: string;
  name: string;
  email: string;
  experience: number;
}

export type Student = {
  id: string;
  name: string;
  email: string;
  branch: 'CE' | 'ETC' | 'ME';
  year: number;
  section: string;
};

export type AttendanceStatus = 'present' | 'absent' | 'unmarked';

export type AttendanceRecord = {
  studentId: string;
  subjectId: string;
  date: string;
  status: AttendanceStatus;
};

export type Enrollment = {
  studentId: string;
  subjectId: string;
};