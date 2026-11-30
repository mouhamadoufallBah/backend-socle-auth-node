import { AuthAuditEvent } from '../modules/auth/auth-audit-event.model.js'
import { OneTimeToken } from '../modules/auth/one-time-token.model.js'
import { RefreshToken } from '../modules/auth/refresh-token.model.js'
import { Course } from '../modules/courses/course.model.js'
import { Enrollment } from '../modules/enrollements/enrollment.model.js'
import { LessonProgress } from '../modules/lesson-progress/lesson-progress.model.js'
import { Lesson } from '../modules/lessons/lesson.model.js'
import { LiveParticipant } from '../modules/lives/live-participant.model.js'
import { Live } from '../modules/lives/live.model.js'
import { Module } from '../modules/module/module.model.js'
import { User } from '../modules/users/user.model.js'
import { sequelize } from './sequelize.js'

let initialized = false

export function initializeModels(): void {
  if (initialized) return

  User.initModel(sequelize)
  RefreshToken.initModel(sequelize)
  OneTimeToken.initModel(sequelize)
  AuthAuditEvent.initModel(sequelize)
  Course.initModel(sequelize)
  Module.initModel(sequelize)
  Lesson.initModel(sequelize)
  Enrollment.initModel(sequelize)
  LessonProgress.initModel(sequelize)

  User.hasMany(RefreshToken, {
    foreignKey: 'userId',
    as: 'refreshTokens',
    onDelete: 'CASCADE',
  })
  RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' })
  RefreshToken.belongsTo(RefreshToken, {
    foreignKey: 'replacedById',
    as: 'replacement',
  })

  User.hasMany(OneTimeToken, {
    foreignKey: 'userId',
    as: 'oneTimeTokens',
    onDelete: 'CASCADE',
  })
  OneTimeToken.belongsTo(User, { foreignKey: 'userId', as: 'user' })

  User.hasMany(AuthAuditEvent, {
    foreignKey: 'userId',
    as: 'authAuditEvents',
    onDelete: 'SET NULL',
  })
  AuthAuditEvent.belongsTo(User, { foreignKey: 'userId', as: 'user' })

  User.hasMany(Course, {
    foreignKey: 'userId',
    as: 'courses',
    onDelete: 'CASCADE',
  })
  Course.belongsTo(User, { foreignKey: 'userId', as: 'author' })

  Course.hasMany(Module, {
    foreignKey: 'courseId',
    as: 'modules',
    onDelete: 'CASCADE',
  })
  Module.belongsTo(Course, {
    foreignKey: 'courseId',
    as: 'course',
  })

  Module.hasMany(Lesson, {
    foreignKey: 'moduleId',
    as: 'lessons',
    onDelete: 'CASCADE',
  })
  Lesson.belongsTo(Module, {
    foreignKey: 'moduleId',
    as: 'module',
  })

  Course.hasMany(Enrollment, { foreignKey: 'courseId', as: 'enrollments', onDelete: 'CASCADE' })
  Enrollment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' })

  User.hasMany(Enrollment, { foreignKey: 'userId', as: 'enrollments', onDelete: 'CASCADE' })
  Enrollment.belongsTo(User, { foreignKey: 'userId', as: 'user' })

  Enrollment.hasMany(LessonProgress, { foreignKey: 'enrollmentId', as: 'progresses', onDelete: 'CASCADE' })
  LessonProgress.belongsTo(Enrollment, { foreignKey: 'enrollmentId', as: 'enrollment' })

  Lesson.hasMany(LessonProgress, { foreignKey: 'lessonId', as: 'progresses', onDelete: 'CASCADE' })
  LessonProgress.belongsTo(Lesson, { foreignKey: 'lessonId', as: 'lesson' })

  initialized = true



  // Init des modèles Lives
  Live.initModel(sequelize);
  LiveParticipant.initModel(sequelize);

  // Associations
  Live.hasMany(LiveParticipant, { foreignKey: 'liveId', as: 'participants' });
  LiveParticipant.belongsTo(Live, { foreignKey: 'liveId', as: 'live' });

  // Si tu as déjà Course et User :
  Live.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });
  Live.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' });
}

export const Models = {
  User,
  RefreshToken,
  OneTimeToken,
  AuthAuditEvent,
  Course,
  Module,
  Lesson,
  Enrollment,
  LessonProgress,
  Live,
  LiveParticipant
}