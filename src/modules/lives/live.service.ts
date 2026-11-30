import { AccessToken } from 'livekit-server-sdk';
import { LiveRepository, CreateLiveRecord } from './live.repository.js';
import { NotFoundError, ForbiddenError } from '../../shared/errors.js';
import { CourseRepository } from '../courses/course.repository.js'; // Pour vérifier si le prof possède le cours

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
}