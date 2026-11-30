import { Live } from "./live.model.js";

export interface CreateLiveRecord {
  courseId: number;
  teacherId: string;
  titre: string;
  slug: string;
  scheduledAt: Date;
  roomName: string;
}

export class LiveRepository {
  async create(data: CreateLiveRecord): Promise<Live> {
    return await Live.create(data);
  }

  async findById(id: number): Promise<Live | null> {
    return await Live.findByPk(id);
  }

  async updateStatus(id: number, status: 'live' | 'ended', startedAt?: Date): Promise<Live | null> {
    const live = await Live.findByPk(id);
    if (!live) return null;
    
    live.status = status;
    if (startedAt) live.startedAt = startedAt;
    
    await live.save();
    return live;
  }
}