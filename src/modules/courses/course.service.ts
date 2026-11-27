import { ConflictError, ForbiddenError, NotFoundError } from "../../shared/errors.js";
import { CourseRepository, CreateCourseRecord, ICourseRepository, ListCoursesInput, UpdateCourseRecord } from "./course.repository.js"
import { ILessonRepository, LessonRepository } from "../lessons/lesson.repository.js";
import { IModuleRepository, ModuleRepository } from "../module/module.repository.js";
import { EnrollmentRepository, IEnrollmentRepository, ListEnrollmentsInput } from "../enrollements/enrollment.repository.js";
import { ILessonProgressRepository, LessonProgressRepository } from "../lesson-progress/lesson-progress.repository.js";
import { Enrollment } from "../enrollements/enrollment.model.js";


export interface AddModuleInput {
  titre: string
}

export interface AddLessonInput {
  titre: string
  contenu?: string | null
  duree?: number | null
}



export class CourseServive{
    constructor(
        private readonly _course: ICourseRepository = new CourseRepository(),
        private readonly _module: IModuleRepository = new ModuleRepository(),
        private readonly _lesson: ILessonRepository = new LessonRepository(),
        private readonly _enrollment: IEnrollmentRepository = new EnrollmentRepository(),
        private readonly _progress: ILessonProgressRepository = new LessonProgressRepository(),
    ){} 

    async list(input: ListCoursesInput) {
        const result = await this._course.list(input)
        
        return {
          courses: result.rows.map((course) => course.toSafeJSON()),
          pagination: {
            page: input.page,
            per_page: input.perPage,
            total: result.count,
            total_pages: Math.ceil(result.count / input.perPage),
            categoryId: input.categoryId
          },
        }
    }

    async create(input: CreateCourseRecord, userId: string){
        input.userId = userId;
        const course = await this._course.create(input);
        return course.toSafeJSON()
    }

     async show(courseId: number) {
        const course = await this._course.findById(courseId)
        if (!course) throw new NotFoundError('Cours introuvable.')
        return course.toSafeJSON()
      }

      async update(courseId: number, userId: string, data: UpdateCourseRecord) {
    const course = await this._course.findById(courseId);
    if (!course) throw new NotFoundError('Cours introuvable.');

    if (course.userId !== userId) {
      throw new ForbiddenError("Vous ne pouvez pas modifier ce cours.");
    }

    const updated = await this._course.update(courseId, data);
    if (!updated) throw new NotFoundError('Cours introuvable.');
    return updated.toSafeJSON();
  }

  async softDelete(courseId: number, userId: string) {
    const course = await this._course.findById(courseId);
    if (!course) throw new NotFoundError('Cours introuvable.');

    if (course.userId !== userId) {
      throw new ForbiddenError("Vous ne pouvez pas supprimer ce cours.");
    }

    await this._course.softDelete(courseId);
  }

  async publish(courseId: number, userId: string) {
    const course = await this._course.findById(courseId);
    if (!course) throw new NotFoundError('Cours introuvable.');

    if (course.userId !== userId) {
      throw new ForbiddenError("Vous ne pouvez pas publier ce cours.");
    }

    if (course.publishAt) {
      throw new ForbiddenError("Ce cours est déjà publié.");
    }

    const published = await this._course.publish(courseId);
    if (!published) throw new NotFoundError('Cours introuvable.');
    return published.toSafeJSON();
  }

   async addModule(courseId: number, userId: string, input: AddModuleInput) {
    const course = await this._course.findById(courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    if (course.userId !== userId) throw new ForbiddenError("Vous ne pouvez pas modifier ce cours.")
    if (course.deletedAt) throw new ForbiddenError("Impossible d'ajouter un module à un cours supprimé.")

    const position = await this._module.countByCourse(courseId)

    const module = await this._module.create({
      courseId,
      titre: input.titre,
      position,
    })

    return module.toSafeJSON()
  }

  async addLesson(moduleId: number, userId: string, input: AddLessonInput) {
    const module = await this._module.findById(moduleId)
    if (!module) throw new NotFoundError('Module introuvable.')

    const course = await this._course.findById(module.courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    if (course.userId !== userId) throw new ForbiddenError("Vous ne pouvez pas modifier ce module.")
    if (course.deletedAt) throw new ForbiddenError("Impossible d'ajouter une leçon à un cours supprimé.")

    const position = await this._lesson.countByModule(moduleId)

    const lesson = await this._lesson.create({
      moduleId,
      titre: input.titre,
      contenu: input.contenu ?? null,
      duree: input.duree ?? null,
      position,
    })

    return lesson.toSafeJSON()
  }

  async enrollSelf(courseId: number, userId: string) {
    const course = await this._course.findById(courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    if (!course.publishAt) throw new ForbiddenError('Impossible de s’inscrire à un cours non publié.')

    const existing = await this._enrollment.findByCourseAndUser(courseId, userId)
    if (existing) throw new ConflictError('Vous êtes déjà inscrit à ce cours.')

    const enrollment = await this._enrollment.create({ courseId, userId })
    return enrollment.toSafeJSON()
  }

  async listEnrollments(courseId: number, teacherId: string, input: ListEnrollmentsInput) {
    const course = await this._course.findById(courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    if (course.userId !== teacherId) throw new ForbiddenError("Accès refusé.")

    const result = await this._enrollment.listByCourse(courseId, input)
    return {
      enrollments: result.rows.map((e: Enrollment) => ({
        ...e.toSafeJSON(),
        user: e.user ? { id: e.user.id, name: e.user.name, email: e.user.email } : null,
      })),
      pagination: {
        page: input.page,
        per_page: input.perPage,
        total: result.count,
        total_pages: Math.ceil(result.count / input.perPage),
      }
    }
  }

  async enrollByTeacher(courseId: number, teacherId: string, targetUserId: string) {
    const course = await this._course.findById(courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    if (course.userId !== teacherId) throw new ForbiddenError("Vous ne pouvez pas inscrire d'élève à ce cours.")

    const existing = await this._enrollment.findByCourseAndUser(courseId, targetUserId)
    if (existing) throw new ConflictError('Cet apprenant est déjà inscrit.')

    const enrollment = await this._enrollment.create({ courseId, userId: targetUserId })
    return enrollment.toSafeJSON()
  }

  async listMyEnrollments(userId: string) {
    const enrollments = await this._enrollment.listByUser(userId)
    
    return enrollments.map((e: Enrollment) => {
      const course = e.course
      const modules = course?.modules || []
      
      let totalLessons = 0
      modules.forEach((m: any) => { totalLessons += (m.lessons?.length || 0) })

      return {
        ...e.toSafeJSON(),
        course: course ? course.toSafeJSON() : null,
        stats: {
          total_modules: modules.length,
          total_lessons: totalLessons,
        }
      }
    })
  }

  async updateProgress(enrollmentId: number, lessonId: number, userId: string, isCompleted: boolean) {
    const enrollment = await this._enrollment.findById(enrollmentId)
    if (!enrollment) throw new NotFoundError('Inscription introuvable.')
    
    if (enrollment.userId !== userId) throw new ForbiddenError("Cette inscription ne vous appartient pas.")

    const progress = await this._progress.upsert({
      enrollmentId,
      lessonId,
      isCompleted,
      completedAt: isCompleted ? new Date() : null,
    })

    return progress.toSafeJSON()
  }

}