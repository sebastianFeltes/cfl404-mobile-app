import { apiRequest } from '@/lib/api';
import { formatIsoDate, type MobileEnrollment } from '@/services/types';

export function getCourses() {
  return apiRequest<{ courses: MobileEnrollment[] }>('/api/mobile/courses');
}

export function getCourse(courseId: string) {
  return apiRequest<MobileEnrollment>(`/api/mobile/courses/${courseId}`);
}

export function toCourseView(item: MobileEnrollment) {
  const course = item.course;
  return {
    id: course.id,
    name: course.name,
    statusName: course.status?.name || 'activo',
    days: item.days?.length ? item.days : ['Días a confirmar'],
    startTime: course.startTime || '—',
    endTime: course.endTime || '—',
    classroom: item.classroom || 'Aula a confirmar',
    instructor: course.instructor,
    description: course.courseDetail?.description || 'Sin descripción cargada.',
    hourQuantity: course.courseDetail?.hourQuantity ?? 0,
    classesQuantity: course.courseDetail?.classesQuantity ?? 0,
    startDate: formatIsoDate(course.startDate),
    endDate: formatIsoDate(course.endDate),
    endorsementBy: course.courseDetail?.endorsementBy || null,
    whatsappGroupUrl: course.whatsappGroupUrl || null,
    resourcesUrl: course.resourcesUrl || null,
    cycleLabel: course.cycleLabel || String(new Date().getFullYear()),
    maxAbsences: item.absenceLimit,
    absenceCount: item.absenceCount,
    attendanceHistory: (item.attendanceHistory || []).map((record) => ({
      ...record,
      date: formatIsoDate(record.date),
    })),
  };
}
