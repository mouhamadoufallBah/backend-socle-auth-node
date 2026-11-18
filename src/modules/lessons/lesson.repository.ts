import { Lesson } from '../lessons/lesson.model.js'

export interface CreateLessonRecord {
  moduleId: number
  titre: string
  contenu?: string | null
  duree?: number | null
  position?: number
}

export interface ILessonRepository {
  findById(id: number): Promise<Lesson | null>
  create(data: CreateLessonRecord): Promise<Lesson>
  countByModule(moduleId: number): Promise<number>
}

export class LessonRepository implements ILessonRepository {
  findById(id: number): Promise<Lesson | null> {
    return Lesson.findOne({ where: { id, deletedAt: null } })
  }

  create(data: CreateLessonRecord): Promise<Lesson> {
    return Lesson.create(data)
  }

  countByModule(moduleId: number): Promise<number> {
    return Lesson.count({ where: { moduleId, deletedAt: null } })
  }
}