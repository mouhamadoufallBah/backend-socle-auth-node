import { Model, DataTypes, Sequelize } from 'sequelize';

export class Live extends Model {
  declare id: number;
  declare courseId: number;
  declare teacherId: string;
  declare titre: string;
  declare slug: string;
  declare scheduledAt: Date;
  declare startedAt: Date | null;
  declare endedAt: Date | null;
  declare status: 'scheduled' | 'live' | 'ended';
  declare roomName: string;

  static initModel(sequelize: Sequelize) {
    Live.init({
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      courseId: { type: DataTypes.INTEGER, allowNull: false, field: 'course_id' },
      teacherId: { type: DataTypes.UUID, allowNull: false, field: 'teacher_id' },
      titre: { type: DataTypes.STRING, allowNull: false },
      slug: { type: DataTypes.STRING, allowNull: false, unique: true },
      scheduledAt: { type: DataTypes.DATE, allowNull: false, field: 'scheduled_at' },
      startedAt: { type: DataTypes.DATE, allowNull: true, field: 'started_at' },
      endedAt: { type: DataTypes.DATE, allowNull: true, field: 'ended_at' },
      status: { type: DataTypes.ENUM('scheduled', 'live', 'ended'), allowNull: false, defaultValue: 'scheduled' },
      roomName: { type: DataTypes.STRING, allowNull: false, field: 'room_name' },
    }, {
      sequelize,
      tableName: 'lives',
      underscored: true,
      timestamps: true,
    });
  }
}