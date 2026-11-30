import { LiveParticipant } from "./live-participant.model.js";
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

    async findParticipantByTicket(ticket: string): Promise<LiveParticipant | null> {
        return await LiveParticipant.findOne({ where: { ticket } });
    }

    async createParticipant(data: { liveId: number; nom: string; email: string; ticket: string; userId?: string }): Promise<LiveParticipant> {
        return await LiveParticipant.create({
            ...data,
            status: 'waiting',
        });
    }

    async findBySlug(slug: string): Promise<Live | null> {
        return await Live.findOne({ where: { slug } });
    }

    async findWaitingParticipants(liveId: number): Promise<LiveParticipant[]> {
        return await LiveParticipant.findAll({
            where: { liveId, status: 'waiting' }
        });
    }

    async findParticipantById(id: number): Promise<LiveParticipant | null> {
        return await LiveParticipant.findByPk(id);
    }

    async updateParticipantStatus(id: number, status: 'admitted' | 'rejected'): Promise<LiveParticipant | null> {
        const participant = await LiveParticipant.findByPk(id);
        if (!participant) return null;
        participant.status = status;
        await participant.save();
        return participant;
    }
}