import { Model, DataTypes, Sequelize } from 'sequelize';

export class LiveParticipant extends Model {
  declare id: number;
  declare liveId: number;
  declare userId: string | null;
  declare nom: string;
  declare email: string;
  declare status: 'waiting' | 'admitted' | 'rejected';
  declare ticket: string;

  static initModel(sequelize: Sequelize) {
    LiveParticipant.init({
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      liveId: { type: DataTypes.INTEGER, allowNull: false, field: 'live_id' },
      userId: { type: DataTypes.UUID, allowNull: true, field: 'user_id' },
      nom: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, allowNull: false },
      status: { type: DataTypes.ENUM('waiting', 'admitted', 'rejected'), allowNull: false, defaultValue: 'waiting' },
      ticket: { type: DataTypes.STRING, allowNull: false, unique: true },
    }, {
      sequelize,
      tableName: 'live_participants',
      underscored: true,
      timestamps: true,
    });
  }
}