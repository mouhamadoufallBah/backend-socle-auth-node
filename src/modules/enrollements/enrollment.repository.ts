import { Op, WhereOptions } from 'sequelize'
import { Course } from '../courses/course.model.js'
import { Enrollment } from './enrollment.model.js'
import { User } from '../users/user.model.js'
import { Module } from '../module/module.model.js'
import { Lesson } from '../lessons/lesson.model.js'

export interface CreateEnrollmentRecord {
  courseId: number
  userId: string
}

export interface ListEnrollmentsInput {
  page: number
  perPage: number
  search?: string
}

export interface IEnrollmentRepository {
  findById(id: number): Promise<Enrollment | null>
  findByCourseAndUser(courseId: number, userId: string): Promise<Enrollment | null>
  create(data: CreateEnrollmentRecord): Promise<Enrollment>
  listByCourse(courseId: number, input: ListEnrollmentsInput): Promise<{ rows: Enrollment[]; count: number }>
  listByUser(userId: string): Promise<Enrollment[]>
}

export class EnrollmentRepository implements IEnrollmentRepository {
  async findById(id: number): Promise<Enrollment | null> {
    return Enrollment.findOne({
      where: { id, deletedAt: null },
      include: [{ model: Course, as: 'course' }],
    })
  }

  async findByCourseAndUser(courseId: number, userId: string): Promise<Enrollment | null> {
    return Enrollment.findOne({
      where: { courseId, userId, deletedAt: null },
    })
  }

  async create(data: CreateEnrollmentRecord): Promise<Enrollment> {
    return Enrollment.create(data)
  }

  async listByCourse(courseId: number, input: ListEnrollmentsInput): Promise<{ rows: Enrollment[]; count: number }> {
    const where: WhereOptions = {
      courseId,
      deletedAt: null,
      ...(input.search
        ? {
            [Op.or]: [
              { '$user.name$': { [Op.like]: `%${input.search}%` } },
              { '$user.email$': { [Op.like]: `%${input.search}%` } },
            ],
          }
        : {}),
    }

    return Enrollment.findAndCountAll({
      where,
      limit: input.perPage,
      offset: (input.page - 1) * input.perPage,
      order: [['enrolledAt', 'DESC']],
      include: [
        { 
          model: User, 
          as: 'user', 
          attributes: ['id', 'name', 'email', 'avatarUrl'] // Ajuste selon tes colonnes User
        }
      ],
      // Obligatoire pour pouvoir filtrer sur les colonnes jointes ($user.name$)
      subQuery: false, 
      distinct: true,
    })
  }

  async listByUser(userId: string): Promise<Enrollment[]> {
    return Enrollment.findAll({
      where: { userId, deletedAt: null },
      order: [['enrolledAt', 'DESC']],
      include: [
        { 
          model: Course, 
          as: 'course',
          include: [
            { model: Module, as: 'modules', include: [{ model: Lesson, as: 'lessons' }] }
          ]
        },
      ],
    })
  }
}