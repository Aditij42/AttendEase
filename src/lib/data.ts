import { AttendanceRecord, Enrollment, Student, Subject, Teacher } from './types'

export const teachers: Teacher[] = [
  {
    id: 't1',
    name: 'Dr. Evelyn Reed',
    email: 'e.reed@university.edu',
    experience: 15,
    gender: 'Female',
  },
]

export const students: Student[] = [
  // CE Students
  { id: 's1', name: 'Liam Johnson', email: 'liam.j@university.edu', branch: 'CE', year: 1, section: 'A', gender: 'Male' },
  { id: 's2', name: 'Olivia Smith', email: 'olivia.s@university.edu', branch: 'CE', year: 1, section: 'B', gender: 'Female' },
  { id: 's3', name: 'Noah Williams', email: 'noah.w@university.edu', branch: 'CE', year: 2, section: 'A', gender: 'Male' },
  { id: 's4', name: 'Emma Brown', email: 'emma.b@university.edu', branch: 'CE', year: 2, section: 'B', gender: 'Female' },
  // ETC Students
  { id: 's5', name: 'Oliver Jones', email: 'oliver.j@university.edu', branch: 'ETC', year: 3, section: 'E', gender: 'Male' },
  { id: 's6', name: 'Ava Garcia', email: 'ava.g@university.edu', branch: 'ETC', year: 4, section: 'E', gender: 'Female' },
  // ME Students
  { id: 's7', name: 'Elijah Miller', email: 'elijah.m@university.edu', branch: 'ME', year: 1, section: 'D', gender: 'Male' },
  { id: 's8', name: 'Charlotte Davis', email: 'charlotte.d@university.edu', branch: 'ME', year: 2, section: 'D', gender: 'Female' },
];

export const subjects: Subject[] = [
  { id: 'sub1', name: 'Advanced Algorithms', code: 'CS301' },
  { id: 'sub2', name: 'Modern Web Development', code: 'CS302' },
  { id: 'sub3', name: 'Database Systems', code: 'CS201' },
  { id: 'sub4', name: 'Machine Learning', code: 'CS401' },
]

// Start with a few enrollments. More can be added via the UI.
export const enrollments: Enrollment[] = [
    { studentId: 's1', subjectId: 'sub1' },
    { studentId: 's1', subjectId: 'sub2' },
    { studentId: 's3', subjectId: 'sub1' },
    { studentId: 's4', subjectId: 'sub3' },
];

const generateAttendanceForStudentSubject = (studentId: string, subjectId: string): AttendanceRecord[] => {
  const records: AttendanceRecord[] = []
  const today = new Date()
  const totalDays = 30; // a month of classes
  for (let i = 0; i < totalDays; i++) {
    const date = new Date()
    date.setDate(today.getDate() - (totalDays - i));
    const dateString = date.toISOString().split('T')[0];

    // Make attendance somewhat random but consistent for each student/subject
    const hash = (studentId + subjectId).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const isPresent = (hash + i) % 5 !== 0; // ~80% attendance
    
    // Don't mark attendance for future dates
    if (date > new Date()) continue;

    records.push({
        studentId,
        subjectId,
        date: dateString,
        status: isPresent ? 'present' : 'absent'
    })
  }
  return records
}


export const attendanceRecords: AttendanceRecord[] = enrollments.flatMap(enrollment => 
    generateAttendanceForStudentSubject(enrollment.studentId, enrollment.subjectId)
);
