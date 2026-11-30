import { Op, WhereOptions } from "sequelize";
import { Course } from "./course.model.js";

import { Lesson } from "../lessons/lesson.model.js";
import { Module } from "../module/module.model.js";

export interface ListCoursesInput {
  page: number
  perPage: number
  search?: string
  categoryId?: number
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
    console.log("Filtre reçu :", input);
    const where: WhereOptions = {
      ...(input.search ? {
        [Op.or]: [
          { titre: { [Op.like]: `%${input.search}%` } }
        ],
      } : {}),

      ...(input.categoryId ? {
        categoryId: input.categoryId
      } : {}),

      publishAt: {
        [Op.ne]: null
      }
    };

    return await Course.findAndCountAll({
      where,
      limit: input.perPage,
      offset: (input.page - 1) * input.perPage,
      order: [['createdAt', 'DESC']],
      distinct: true,
      include: [
        {
          model: Module,
          as: 'modules',
          attributes: ['id', 'titre', 'position', 'is_free'],
          include: [
            {
              model: Lesson,
              as: 'lessons',
              attributes: ['id', 'titre', 'duree', 'position']
            },
          ]
        }
      ],
    });
  }

  async create(data: CreateCourseRecord): Promise<Course> {
    return await Course.create(data)
  }

  async findById(id: number): Promise<Course | null> {
    return await Course.findByPk(id, {
      include: [
        {
          model: Module,
          as: 'modules',
          attributes: ['id', 'titre', 'position', 'is_free'],
          include: [
            {
              model: Lesson,
              as: 'lessons',
              attributes: ['id', 'titre', 'duree', 'position']
            },
          ]
        }
      ],
    })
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