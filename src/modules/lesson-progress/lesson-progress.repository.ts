import { LessonProgress } from './lesson-progress.model.js'

export interface UpsertProgressRecord {
  enrollmentId: number
  lessonId: number
  isCompleted: boolean
  completedAt?: Date | null
}

export interface ILessonProgressRepository {
  findById(id: number): Promise<LessonProgress | null>
  findByEnrollmentAndLesson(enrollmentId: number, lessonId: number): Promise<LessonProgress | null>
  upsert(data: UpsertProgressRecord): Promise<LessonProgress>
  listByEnrollment(enrollmentId: number): Promise<LessonProgress[]>
}

export class LessonProgressRepository implements ILessonProgressRepository {
  async findById(id: number): Promise<LessonProgress | null> {
    return LessonProgress.findByPk(id)
  }

  async findByEnrollmentAndLesson(enrollmentId: number, lessonId: number): Promise<LessonProgress | null> {
    return LessonProgress.findOne({
      where: { enrollmentId, lessonId },
    })
  }

  async upsert(data: UpsertProgressRecord): Promise<LessonProgress> {
    const existing = await this.findByEnrollmentAndLesson(data.enrollmentId, data.lessonId)
    
    if (existing) {
      await existing.update({
        isCompleted: data.isCompleted,
        completedAt: data.completedAt ?? (data.isCompleted ? new Date() : null),
      })
      return existing
    }

    return LessonProgress.create({
      enrollmentId: data.enrollmentId,
      lessonId: data.lessonId,
      isCompleted: data.isCompleted,
      completedAt: data.completedAt ?? (data.isCompleted ? new Date() : null),
    })
  }

  async listByEnrollment(enrollmentId: number): Promise<LessonProgress[]> {
    return LessonProgress.findAll({
      where: { enrollmentId },
      order: [['createdAt', 'ASC']],
    })
  }
}