import { beforeEach, describe, expect, it } from 'vitest'
import { CourseServive } from './course.service.js'
import {
  InMemoryCourseRepository,
  InMemoryEnrollmentRepository,
  InMemoryLessonProgressRepository,
  InMemoryModuleRepository,
  InMemoryLessonRepository
} from '../../tests/fakes/course-fakes.js'

describe('CourseService - Enrollments & Progress', () => {
  let courses: InMemoryCourseRepository
  let modules: InMemoryModuleRepository
  let lessons: InMemoryLessonRepository
  let enrollments: InMemoryEnrollmentRepository
  let progresses: InMemoryLessonProgressRepository
  let service: CourseServive

  beforeEach(() => {
    courses = new InMemoryCourseRepository()
    modules = new InMemoryModuleRepository()
    lessons = new InMemoryLessonRepository()
    enrollments = new InMemoryEnrollmentRepository()
    progresses = new InMemoryLessonProgressRepository()
    service = new CourseServive(courses, modules, lessons, enrollments, progresses)
  })

  async function createPublishedCourse(teacherId: string) {
    const course = await courses.create({
      titre: 'Cours Test',
      description: 'Desc',
      imageUrl: 'img.jpg',
      categoryId: 1,
      userId: teacherId,
    })
    await courses.publish(course.id)
    return course
  }

  describe('enrollSelf', () => {
    it('inscrit un apprenant à un cours publié', async () => {
      const course = await createPublishedCourse('teacher-1')
      
      const result = await service.enrollSelf(course.id, 'student-1')
      
      expect(result).toHaveProperty('id')
      expect(enrollments.enrollments).toHaveLength(1)
      expect(enrollments.enrollments[0].userId).toBe('student-1')
    })

    it('refuse l’inscription si le cours n’est pas publié', async () => {
      const course = await courses.create({ 
        titre: 'Brouillon', description: '', imageUrl: '', categoryId: 1, userId: 'teacher-1' 
      }) // Non publié

      await expect(service.enrollSelf(course.id, 'student-1')).rejects.toMatchObject({
        status: 403,
        message: expect.stringContaining('non publié')
      })
    })

    it('empêche un utilisateur de s’inscrire deux fois', async () => {
      const course = await createPublishedCourse('teacher-1')
      await service.enrollSelf(course.id, 'student-1')

      await expect(service.enrollSelf(course.id, 'student-1')).rejects.toMatchObject({
        status: 409, // ConflictError
      })
    })
  })

  describe('listEnrollments', () => {
    it('liste les inscrits pour le professeur propriétaire', async () => {
      const course = await createPublishedCourse('teacher-1')
      await service.enrollSelf(course.id, 'student-1')

      const result = await service.listEnrollments(course.id, 'teacher-1', { page: 1, perPage: 10 })
      
      expect(result.enrollments).toHaveLength(1)
      expect(result.pagination.total).toBe(1)
    })

    it('refuse l’accès à un autre professeur', async () => {
      const course = await createPublishedCourse('teacher-1')

      await expect(service.listEnrollments(course.id, 'teacher-2', { page: 1, perPage: 10 }))
        .rejects.toMatchObject({ status: 403 })
    })
  })

  describe('updateProgress', () => {
    it('met à jour la progression d’une leçon', async () => {
      const course = await createPublishedCourse('teacher-1')
      const enrollment = await service.enrollSelf(course.id, 'student-1')

      const progress = await service.updateProgress(enrollment.id, 1, 'student-1', true)

      expect(progress.isCompleted).toBe(true)
      expect(progresses.progresses).toHaveLength(1)
      expect(progresses.progresses[0].lessonId).toBe(1)
    })

    it('empêche un élève de modifier la progression d’un autre', async () => {
      const course = await createPublishedCourse('teacher-1')
      const enrollment = await service.enrollSelf(course.id, 'student-1')

      await expect(service.updateProgress(enrollment.id, 1, 'hacker-2', true))
        .rejects.toMatchObject({ status: 403 })
    })
  })

  describe('addModule', () => {
    it('ajoute un module au cours du professeur', async () => {
      const course = await createPublishedCourse('teacher-1')
      
      const module = await service.addModule(course.id, 'teacher-1', { titre: 'Module 1' })
      
      expect(module.titre).toBe('Module 1')
      expect(modules.modules).toHaveLength(1)
    })

    it('empêche un prof de modifier le cours d’un autre', async () => {
      const course = await createPublishedCourse('teacher-1')
      
      await expect(service.addModule(course.id, 'teacher-2', { titre: 'Module 1' }))
        .rejects.toMatchObject({ status: 403 })
    })
  })
})