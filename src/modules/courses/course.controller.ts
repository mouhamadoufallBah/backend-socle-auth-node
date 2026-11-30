import type { Request, Response } from 'express'
import { sendSuccess } from '../../shared/api-response.js';
import { CourseServive } from './course.service.js';
import { CreateCourseRecord, UpdateCourseRecord } from './course.repository.js';

const service = new CourseServive();

export const CourseController = {
  async index(request: Request, response: Response) {
    const query = request.validated?.query as {
      page: number
      per_page: number
      search?: string
      categoryId: number
    }

    const result = await service.list({
      page: query.page,
      perPage: query.per_page,
      categoryId: query.categoryId,
      ...(query.search ? { search: query.search } : {}),

    });

    return sendSuccess(response, result.courses, 200, result.pagination);
  },

  async create(request: Request, response: Response) {
    const result = await service.create(request.validated?.body as CreateCourseRecord, request.auth!.userId);
    return sendSuccess(response, result, 201);
  },

  async show(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: number }
    return sendSuccess(response, await service.show(id))
  },

  async update(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: number };
    const body = request.validated?.body as UpdateCourseRecord;
    const userId = request.auth!.userId; // selon ton middleware auth

    const result = await service.update(id, userId, body);
    return sendSuccess(response, result);
  },

  async softDelete(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: number };
    const userId = request.auth!.userId;

    await service.softDelete(id, userId);
    return sendSuccess(response, { message: 'Cours supprimé.' });
  },

  async publish(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: number };
    const userId = request.auth!.userId;

    const result = await service.publish(id, userId);
    return sendSuccess(response, result);
  },

  async addModule(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: number }
    const body = request.validated?.body as { titre: string }
    const userId = request.auth!.userId;

    const result = await service.addModule(id, userId, body)
    return sendSuccess(response, result, 201)
  },

  async addLesson(request: Request, response: Response) {
    const { moduleId } = request.validated?.params as { moduleId: number }
    const body = request.validated?.body as {
      titre: string
      contenu?: string | null
      duree?: number | null
    }
    const userId = request.auth!.userId;

    const result = await service.addLesson(moduleId, userId, body)
    return sendSuccess(response, result, 201)
  },

    async enroll(request: Request, response: Response) {
    const { id } = request.validated?.params as { id: number };
    const userId = request.auth!.userId;

    const result = await service.enrollSelf(id, userId);
    return sendSuccess(response, result, 201);
  },

  async myEnrollments(request: Request, response: Response) {
    const userId = request.auth!.userId;
    
    const result = await service.listMyEnrollments(userId);
    return sendSuccess(response, result);
  },

  async updateProgress(request: Request, response: Response) {
    const { enrollmentId } = request.validated?.params as { enrollmentId: number };
    const { lessonId } = request.validated?.params as { lessonId: number }; // Si tu le passes dans l'URL
    const { isCompleted } = request.validated?.body as { isCompleted: boolean };
    const userId = request.auth!.userId;

    const result = await service.updateProgress(enrollmentId, lessonId, userId, isCompleted);
    return sendSuccess(response, result);
  },
}