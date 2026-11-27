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

}