import {
  DataTypes,
  Model,
  NonAttribute,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'
import { Course } from '../courses/course.model.js'
import { User } from '../users/user.model.js'
import { LessonProgress } from '../lesson-progress/lesson-progress.model.js'

export class Enrollment extends Model<
  InferAttributes<Enrollment>,
  InferCreationAttributes<Enrollment>
> {
  declare id: CreationOptional<number>
  declare courseId: number
  declare userId: string
  declare enrolledAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  declare course?: NonAttribute<Course>
  declare user?: NonAttribute<User>
  declare progresses?: NonAttribute<LessonProgress[]>

  static initModel(sequelize: Sequelize): typeof Enrollment {
    Enrollment.init(
      {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        courseId: { type: DataTypes.INTEGER, allowNull: false, field: 'course_id' },
        userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
        enrolledAt: { type: DataTypes.DATE, allowNull: false, field: 'enrolled_at', defaultValue: DataTypes.NOW, },
        deletedAt: { type: DataTypes.DATE, allowNull: true, field: 'deleted_at' },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      {
        sequelize,
        tableName: 'enrollments',
        modelName: 'Enrollment',
        underscored: true,
      },
    )

    return Enrollment
  }

  toSafeJSON() {
    return {
      id: this.id,
      courseId: this.courseId,
      userId: this.userId,
      enrolledAt: this.enrolledAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    }
  }
}