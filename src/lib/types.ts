export type Subject = {
  id: string;
  name: string;
  code: string;
};

export type Teacher = {
  id: string;
  name: string;
  email: string;
  experience: number;
  gender: 'Male' | 'Female' | 'Other';
}

export type Student = {
  id: string;
  name: string;
  email: string;
  branch: 'CE' | 'ETC' | 'ME';
  year: number;
  section: string;
  gender: 'Male' | 'Female' | 'Other';
};

export type AttendanceStatus = 'present' | 'absent' | 'unmarked' | 'holiday';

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
