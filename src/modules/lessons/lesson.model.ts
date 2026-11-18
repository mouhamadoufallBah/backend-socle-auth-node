import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize';

export class Lesson extends Model<
  InferAttributes<Lesson>,
  InferCreationAttributes<Lesson>
> {
  declare id: CreationOptional<number>;
  declare moduleId: number;
  declare titre: string;
  declare contenu: CreationOptional<string | null>;
  declare duree: CreationOptional<number | null>;
  declare position: CreationOptional<number>;
  declare deletedAt: CreationOptional<Date | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initModel(sequelize: Sequelize): typeof Lesson {
    Lesson.init(
      {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        moduleId: { type: DataTypes.INTEGER, allowNull: false, field: 'module_id' },
        titre: { type: DataTypes.STRING(120), allowNull: false },
        contenu: { type: DataTypes.TEXT, allowNull: true },
        duree: { type: DataTypes.INTEGER, allowNull: true },
        position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        deletedAt: { type: DataTypes.DATE, allowNull: true, field: 'deleted_at' },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      {
        sequelize,
        tableName: 'lessons',
        modelName: 'Lesson',
        underscored: true,
      },
    );

    return Lesson;
  }

  toSafeJSON() {
    return {
      id: this.id,
      moduleId: this.moduleId,
      titre: this.titre,
      contenu: this.contenu,
      duree: this.duree,
      position: this.position,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}