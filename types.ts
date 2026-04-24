export enum UserRole {
  STUDENT = 'STUDENT',
  FACULTY = 'FACULTY',
  ADMIN = 'ADMIN'
}

export enum RegistrationStatus {
  CONFIRMED = 'CONFIRMED',
  WAITING = 'WAITING'
}

// Entity: User
export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // In a real app, this would be hashed
  role: UserRole;
}

// Entity: Seminar
export interface Seminar {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  location: string;
  capacity: number;
  speaker: string;
  targetAudience?: 'STUDENT' | 'FACULTY' | 'ALL';
  creatorId: string;
  imageUrl?: string;
  isCompleted?: boolean;
  completedAt?: number;
}

// Entity: Registration
export interface Registration {
  id: string;
  seminarId: string;
  studentId: string;
  studentName?: string; // Hydrated field
  studentEmail?: string; // Hydrated field
  status: RegistrationStatus;
  timestamp: number; // For FIFO queue logic
  isClaimed?: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

// Entity: Simulated Email
export interface Email {
  id: string;
  to: string; // User email
  sender: string;
  subject: string;
  body: string;
  timestamp: number;
  read: boolean;
}