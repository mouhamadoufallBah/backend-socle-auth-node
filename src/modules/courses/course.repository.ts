import { Op, WhereOptions } from "sequelize";
import { Course } from "./course.model.js";

export interface ListCoursesInput {
  page: number
  perPage: number
  search?: string
}

export interface CreateCourseRecord {
  titre: string;
  description: string;
  imageUrl: string;
  categoryId: number;
  userId: string
  publishAt?: Date,
  deleteAt?: Date
}

export interface ICourseRepository {
  list(input: ListCoursesInput): Promise<{ rows: Course[]; count: number }>;
  create(data: CreateCourseRecord): Promise<Course>;
  findById(id: number): Promise<Course | null>;
}

export interface UpdateCourseRecord {
  titre?: string;
  description?: string;
  imageUrl?: string;
  categoryId?: number;
}

export interface ICourseRepository {
  list(input: ListCoursesInput): Promise<{ rows: Course[]; count: number }>;
  create(data: CreateCourseRecord): Promise<Course>;
  findById(id: number): Promise<Course | null>;
  update(id: number, data: UpdateCourseRecord): Promise<Course | null>;
  softDelete(id: number): Promise<boolean>;
  publish(id: number): Promise<Course | null>;
}

export class CourseRepository implements ICourseRepository {

  async list(input: ListCoursesInput): Promise<{ rows: Course[]; count: number; }> {
    const where: WhereOptions = {
      ...(input.search ?
        {
          [Op.or]: [
            { titre: { [Op.like]: `%${input.search}%` } },
          ],
        }
        : {}),
    };

    return await Course.findAndCountAll({
      where,
      limit: input.perPage,
      offset: (input.page - 1) * input.perPage,
      order: [['createdAt', 'DESC']],
    });
  }

  async create(data: CreateCourseRecord): Promise<Course> {
    return await Course.create(data)
  }

  async findById(id: number): Promise<Course | null> {
    return await Course.findByPk(id)
  }

  async update(id: number, data: UpdateCourseRecord): Promise<Course | null> {
    const course = await Course.findByPk(id);
    if (!course) return null;
    await course.update(data);
    return course;
  }

  async softDelete(id: number): Promise<boolean> {
    const course = await Course.findByPk(id);
    if (!course) return false;
    await course.update({ deletedAt: new Date() });
    return true;
  }

  async publish(id: number): Promise<Course | null> {
    const course = await Course.findByPk(id);
    if (!course) return null;
    await course.update({ publishAt: new Date() });
    return course;
  }
}