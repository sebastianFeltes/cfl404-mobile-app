export interface AttendanceRecord {
  id: string;
  date: string;
  codeId?: number;
  codeName: string;
  countsAsAbsence: boolean;
}

export interface CourseNotification {
  id: string;
  courseId: string | null;
  courseName: string;
  title: string;
  message: string;
  date: string;
  type: 'operativo' | 'academico' | 'informativo';
}

export interface MobileEnrollment {
  userCourseId: string;
  enrollmentDate: string;
  absenceCount: number;
  absenceLimit: number;
  attendanceSummary: {
    present: number;
    absent: number;
    late: number;
  };
  days: string[];
  classroom: string | null;
  notification: string | null;
  attendanceHistory?: AttendanceRecord[];
  course: {
    id: string;
    name: string;
    statusId: number;
    status: { name: string };
    startDate: string | null;
    endDate: string | null;
    startTime: string | null;
    endTime: string | null;
    isAnnual: boolean;
    maxAbsences: number;
    instructorId: string;
    instructor: {
      firstName: string;
      lastName: string;
      email?: string | null;
      profilePhotoUrl?: string | null;
    };
    courseDetail: {
      description: string | null;
      hourQuantity: number;
      classesQuantity: number;
      quota?: number | null;
      titleRequired?: boolean;
      endorsementBy?: string | null;
      sponsorName: string | null;
      sponsorLogo: string | null;
    };
    whatsappGroupUrl?: string | null;
    resourcesUrl?: string | null;
    cycleLabel?: string;
  };
}

export interface BenefitItem {
  id: string | number;
  nombre: string;
  rubro: string;
  direccion: string;
  descuento: string;
  descuentoDetalle: string;
  telefono: string;
  descripcion: string;
  catalogo?: string[];
  horario?: string;
}

export interface ContactInfo {
  phone: string;
  phoneRaw: string;
  email: string;
  address: string;
  city: string;
  schedule: string;
  institutionName?: string;
  social: {
    instagram: string;
    youtube: string;
    facebook: string;
    tiktok: string;
    twitterX: string;
    email: string;
    whatsapp: string;
    whatsappRaw: string;
    phone: string;
  };
}

export interface HelpTopic {
  id: string;
  icon: string;
  title: string;
  description: string;
  important: string;
}

export interface AboutCreator {
  name: string;
  role: string;
}

export interface AboutInfo {
  appName: string;
  institution: string;
  campus: string;
  summary: string;
  creators: AboutCreator[];
  support: {
    email: string;
    mailto: string;
    detail: string;
  };
  rate: {
    title: string;
    description: string;
    androidUrl: string | null;
    iosUrl: string | null;
  };
}

export interface CooperadoraMonth {
  month: number;
  label: string;
  paid: boolean;
  amount: number | null;
  paymentDate: string | null;
  notes: string | null;
}

export interface CooperadoraPayload {
  year: number;
  monthlyAmount: number;
  bank: {
    banco: string;
    alias: string;
    cbu: string;
    cuit: string;
    whatsappNumber: string;
    whatsappMessage: string;
  };
  months: CooperadoraMonth[];
}

export function formatIsoDate(value: string | null | undefined) {
  if (!value) return 'A confirmar';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}
