import { ICourseRepository, CreateCourseRecord, ListCoursesInput, UpdateCourseRecord } from '../../modules/courses/course.repository.js'
import { IModuleRepository, CreateModuleRecord } from '../../modules/module/module.repository.js'
import { ILessonRepository, CreateLessonRecord } from '../../modules/lessons/lesson.repository.js'
import { IEnrollmentRepository, CreateEnrollmentRecord, ListEnrollmentsInput } from '../../modules/enrollements/enrollment.repository.js'
import { ILessonProgressRepository, UpsertProgressRecord } from '../../modules/lesson-progress/lesson-progress.repository.js'
import { Course } from '../../modules/courses/course.model.js'
import { Module } from '../../modules/module/module.model.js'
import { Lesson } from '../../modules/lessons/lesson.model.js'
import { Enrollment } from '../../modules/enrollements/enrollment.model.js'
import { LessonProgress } from '../../modules/lesson-progress/lesson-progress.model.js'

export class InMemoryCourseRepository implements ICourseRepository {
  public courses: any[] = []

  async list(input: ListCoursesInput) {
    const rows = this.courses.filter(c => !c.deletedAt)
    return { rows, count: rows.length }
  }
 
  async create(data: CreateCourseRecord): Promise<Course> {
    const course = {
      id: this.courses.length + 1,
      ...data,
      publishAt: data.publishAt || null,
      deletedAt: null,
      toSafeJSON: function () { return { id: this.id, titre: this.titre } }
    }
    this.courses.push(course)
    return course as any
  }

  async findById(id: number): Promise<Course | null> {
    return this.courses.find(c => c.id === id && !c.deletedAt) as any || null
  }

  async update(id: number, data: UpdateCourseRecord): Promise<Course | null> {
    const index = this.courses.findIndex(c => c.id === id)
    if (index === -1) return null
    this.courses[index] = { ...this.courses[index], ...data }
    return this.courses[index] as any
  }

  async softDelete(id: number): Promise<boolean> {
    const index = this.courses.findIndex(c => c.id === id)
    if (index === -1) return false
    this.courses[index].deletedAt = new Date()
    return true
  }

  async publish(id: number): Promise<Course | null> {
    const index = this.courses.findIndex(c => c.id === id)
    if (index === -1) return null
    this.courses[index].publishAt = new Date()
    return this.courses[index] as any
  }
}

export class InMemoryEnrollmentRepository implements IEnrollmentRepository {
  public enrollments: any[] = []

  async findById(id: number): Promise<Enrollment | null> {
    return this.enrollments.find(e => e.id === id) as any || null
  }

  async findByCourseAndUser(courseId: number, userId: string): Promise<Enrollment | null> {
    return this.enrollments.find(e => e.courseId === courseId && e.userId === userId) as any || null
  }

  async create(data: CreateEnrollmentRecord): Promise<Enrollment> {
    const enrollment = {
      id: this.enrollments.length + 1,
      ...data,
      enrolledAt: new Date(),
      toSafeJSON: function () { return { id: this.id, courseId: this.courseId } }
    }
    this.enrollments.push(enrollment)
    return enrollment as any
  }

  async listByCourse(courseId: number, input: ListEnrollmentsInput) {
    const rows = this.enrollments.filter(e => e.courseId === courseId)
    return { rows, count: rows.length }
  }

  async listByUser(userId: string): Promise<Enrollment[]> {
    return this.enrollments.filter(e => e.userId === userId) as any[]
  }
}

export class InMemoryLessonProgressRepository implements ILessonProgressRepository {
  public progresses: any[] = []

  async findById(id: number): Promise<LessonProgress | null> {
    return this.progresses.find(p => p.id === id) as any || null
  }

  async findByEnrollmentAndLesson(enrollmentId: number, lessonId: number): Promise<LessonProgress | null> {
    return this.progresses.find(p => p.enrollmentId === enrollmentId && p.lessonId === lessonId) as any || null
  }

  async upsert(data: UpsertProgressRecord): Promise<LessonProgress> {
    const existing = await this.findByEnrollmentAndLesson(data.enrollmentId, data.lessonId)
    if (existing) {
      Object.assign(existing, data)
      return existing
    }
    const progress = {
      id: this.progresses.length + 1,
      ...data,
      toSafeJSON: function () { return { id: this.id, isCompleted: this.isCompleted } }
    }
    this.progresses.push(progress)
    return progress as any
  }

  async listByEnrollment(enrollmentId: number): Promise<LessonProgress[]> {
    return this.progresses.filter(p => p.enrollmentId === enrollmentId) as any[]
  }
}

export class InMemoryModuleRepository implements IModuleRepository {
  public modules: any[] = []
  async findById(id: number): Promise<Module | null> { return this.modules.find(m => m.id === id) || null }
  
  async create(data: CreateModuleRecord): Promise<Module> {
    const m = { 
      id: this.modules.length + 1, 
      ...data, 
      toSafeJSON: function() { 
        return { id: this.id, titre: this.titre, courseId: this.courseId, position: this.position } 
      } 
    }
    this.modules.push(m)
    return m as any
  }

  async countByCourse(courseId: number): Promise<number> { 
    return this.modules.filter(m => m.courseId === courseId).length 
  }
}

export class InMemoryLessonRepository implements ILessonRepository {
  public lessons: any[] = []
  async findById(id: number): Promise<Lesson | null> { return this.lessons.find(l => l.id === id) || null }
  
  async create(data: CreateLessonRecord): Promise<Lesson> {
    const l = { 
      id: this.lessons.length + 1, 
      ...data, 
      toSafeJSON: function() { 
        return { id: this.id, titre: this.titre, moduleId: this.moduleId, duree: this.duree } 
      } 
    }
    this.lessons.push(l)
    return l as any
  }

  async countByModule(moduleId: number): Promise<number> { 
    return this.lessons.filter(l => l.moduleId === moduleId).length 
  }
}