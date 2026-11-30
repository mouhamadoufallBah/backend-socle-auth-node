import { AccessToken } from 'livekit-server-sdk';
import { LiveRepository, CreateLiveRecord } from './live.repository.js';
import { NotFoundError, ForbiddenError } from '../../shared/errors.js';
import { CourseRepository } from '../courses/course.repository.js';
import crypto from 'crypto';



export class LiveService {
  constructor(
    private readonly _live: LiveRepository = new LiveRepository(),
    private readonly _course: CourseRepository = new CourseRepository()
  ) {}

  async createLive(courseId: number, teacherId: string, titre: string, scheduledAt: Date) {
    const course = await this._course.findById(courseId);
    if (!course) throw new NotFoundError('Cours introuvable.');
    if (course.userId !== teacherId) throw new ForbiddenError("Vous ne pouvez pas créer un live pour ce cours.");

    const slug = titre.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();

    const roomName = `live-${courseId}-${Date.now()}`;

    const live = await this._live.create({
      courseId,
      teacherId,
      titre,
      slug,
      scheduledAt,
      roomName,
    });

    return live.toJSON();
  }


  async startLive(liveId: number, teacherId: string) {
    const live = await this._live.findById(liveId);
    if (!live) throw new NotFoundError('Live introuvable.');
    if (live.teacherId !== teacherId) throw new ForbiddenError("Vous n'êtes pas le créateur de ce live.");


    await this._live.updateStatus(liveId, 'live', new Date());

    const at = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET, {
      identity: teacherId,
      name: "Professeur",
    });

    at.addGrant({ 
      roomJoin: true, 
      room: live.roomName,
      roomAdmin: true,
    });

    const token = await at.toJwt();

    return { 
      token, 
      roomName: live.roomName,
      url: process.env.LIVEKIT_URL 
    };
  }

   async joinLive(slug: string, nom: string, email: string, userId?: string) {
    const live = await this._live.findBySlug(slug); // Assure-toi d'avoir cette méthode findBySlug dans le repo
    if (!live) throw new NotFoundError('Live introuvable.');
    if (live.status === 'ended') throw new ForbiddenError('Ce live est terminé.');

    // Génération d'un ticket unique
    const ticket = crypto.randomUUID();

    const participant = await this._live.createParticipant({
      liveId: live.id,
      nom,
      email,
      ticket,
      userId, // Optionnel si l'utilisateur est connecté
    });

    return {
      message: 'Vous avez rejoint la salle d\'attente.',
      ticket: participant.ticket,
    };
  }

   // 1. Le prof admet un participant
  async admitParticipant(liveId: number, participantId: number, teacherId: string) {
    const live = await this._live.findById(liveId);
    if (!live) throw new NotFoundError('Live introuvable.');
    if (live.teacherId !== teacherId) throw new ForbiddenError("Vous n'êtes pas le créateur de ce live.");

    const participant = await this._live.findParticipantById(participantId);
    if (!participant || participant.liveId !== liveId) throw new NotFoundError('Participant introuvable.');

    await this._live.updateParticipantStatus(participantId, 'admitted');
    return { message: 'Participant admis avec succès.' };
  }

  // 2. L'invité échange son ticket contre un Token LiveKit
  async getParticipantToken(ticket: string) {
    const participant = await this._live.findParticipantByTicket(ticket);
    if (!participant) throw new NotFoundError('Ticket invalide.');
    if (participant.status !== 'admitted') throw new ForbiddenError('Vous devez attendre d\'être admis par le professeur.');

    const live = await this._live.findById(participant.liveId);
    if (!live) throw new NotFoundError('Live introuvable.');

    // 👈 GÉNÉRATION DU TOKEN LIVEKIT POUR L'INVITÉ
    const at = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET, {
      identity: `guest-${participant.id}`,
      name: participant.nom,
    });

    at.addGrant({ 
      roomJoin: true, 
      room: live.roomName,
      canPublish: false,
      canSubscribe: true, 
    });

    const token = await at.toJwt();

    return { 
      token, 
      roomName: live.roomName,
      url: process.env.LIVEKIT_URL 
    };
}

}