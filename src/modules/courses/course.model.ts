import {
    DataTypes,
    Model,
    NonAttribute,
    type CreationOptional,
    type InferAttributes,
    type InferCreationAttributes,
    type Sequelize,
} from 'sequelize'
import { Module } from '../module/module.model.js';
import { Enrollment } from '../enrollements/enrollment.model.js';

export class Course extends Model<InferAttributes<Course>, InferCreationAttributes<Course>> {
    declare id: CreationOptional<number>;
    declare titre: string;
    declare description: string;
    declare imageUrl: string;
    declare categoryId: number;
    declare userId: string;
    declare publishAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;
    declare createdAt: CreationOptional<Date>
    declare updatedAt: CreationOptional<Date>
    

    declare modules?: NonAttribute<Module[]>
    declare enrollments?: NonAttribute<Enrollment[]>


    static initModel(sequelize: Sequelize): typeof Course {
        Course.init(
            {
                id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
                titre: { type: DataTypes.STRING(120), allowNull: false },
                description: { type: DataTypes.TEXT, allowNull: false },
                imageUrl: { type: DataTypes.STRING, allowNull: false, field: 'image_url' },
                categoryId: { type: DataTypes.INTEGER, allowNull: false, field: 'category_id' },
                userId: { type: DataTypes.UUID, field: 'user_id' },
                publishAt: { type: DataTypes.DATE, allowNull: true, defaultValue: false, field: 'publish_at' },
                deletedAt: { type: DataTypes.DATE, allowNull: true, defaultValue: false, field: 'deleted_at' },
                createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
                updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
            },
            { sequelize, tableName: 'courses', modelName: 'Course', underscored: true },
        );

        return Course;
    }


    toSafeJSON() {
        return {
            id: this.id,
            titre: this.titre,
            description: this.description,
            imageUrl: this.imageUrl,
            categoryId: this.categoryId,
            userId: this.userId,
            publishAt: this.publishAt,
            deletedAt: this.deletedAt,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            modules: this.modules
        }
    }

}
