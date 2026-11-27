import {
  DataTypes,
  Model,
  NonAttribute,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize';
import { Lesson } from '../lessons/lesson.model.js';

export class Module extends Model<
  InferAttributes<Module>,
  InferCreationAttributes<Module>
> {
  declare id: CreationOptional<number>;
  declare courseId: number;
  declare titre: string;
  declare position: CreationOptional<number>;
  declare deletedAt: CreationOptional<Date | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare lessons?: NonAttribute<Lesson[]>


  static initModel(sequelize: Sequelize): typeof Module {
    Module.init(
      {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        courseId: { type: DataTypes.INTEGER, allowNull: false, field: 'course_id' },
        titre: { type: DataTypes.STRING(120), allowNull: false },
        position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        deletedAt: { type: DataTypes.DATE, allowNull: true, field: 'deleted_at' },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      {
        sequelize,
        tableName: 'modules',
        modelName: 'Module',
        underscored: true,
      },
    );

    return Module;
  }

  toSafeJSON() {
    return {
      id: this.id,
      courseId: this.courseId,
      titre: this.titre,
      position: this.position,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      lessons: this.lessons
    };
  }
}