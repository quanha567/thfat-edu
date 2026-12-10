export type TClassStatus = "active" | "closed";

export type TClassStatusFilter = "all" | TClassStatus;

export type TClass = {
  id: string;
  code: string;
  name: string;
  academicYear: number;
  status: TClassStatus;
  studentCount: number;
  createdAt: string;
  updatedAt: string;
};

export type TClassStudent = {
  userId: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  gender: "male" | "female" | "other" | null;
  studentCode: string | null;
  joinedAt: string;
};

export type TClassTeacherRole = "lead" | "assistant";

export type TClassTeacher = {
  teacherId: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  gender: "male" | "female" | "other" | null;
  role: TClassTeacherRole;
};

export type TClassSession = {
  id: string;
  classId: string;
  /** 1 = thứ Hai … 7 = Chủ nhật. */
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  location: string | null;
};

export type TClassDetail = TClass & {
  students: TClassStudent[];
  teachers: TClassTeacher[];
  sessions: TClassSession[];
};

export type TSessionInput = {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  location?: string | null;
};

export type TSessionMutationResponse = {
  session: TClassSession;
  warnings: string[];
};

export type TClassesListParams = {
  page?: number;
  limit?: number;
  search?: string;
  academicYear?: number;
  status?: TClassStatusFilter;
};

export type TClassesListResponse = {
  items: TClass[];
  total: number;
  page: number;
  limit: number;
};

export type TCreateClassInput = {
  code: string;
  name: string;
  academicYear: number;
};

export type TUpdateClassInput = {
  id: string;
  code?: string;
  name?: string;
};

export type TEnrollStudentInput = {
  classId: string;
  studentId: string;
};
