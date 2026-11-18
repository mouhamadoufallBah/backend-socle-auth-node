import { Module } from '../module/module.model.js'

export interface CreateModuleRecord {
  courseId: number
  titre: string
  position?: number
}

export interface IModuleRepository {
  findById(id: number): Promise<Module | null>
  create(data: CreateModuleRecord): Promise<Module>
  countByCourse(courseId: number): Promise<number>
}

export class ModuleRepository implements IModuleRepository {
  findById(id: number): Promise<Module | null> {
    return Module.findOne({ where: { id, deletedAt: null } })
  }

  create(data: CreateModuleRecord): Promise<Module> {
    return Module.create(data)
  }

  countByCourse(courseId: number): Promise<number> {
    return Module.count({ where: { courseId, deletedAt: null } })
  }
}