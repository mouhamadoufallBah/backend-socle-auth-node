const json = (schema: unknown) => ({
  content: { 'application/json': { schema } },
})

const body = (schema: string) => ({
  required: true,
  ...json({ $ref: `#/components/schemas/${schema}` }),
})

const error = (description: string) => ({
  description,
  ...json({ $ref: '#/components/schemas/ApiError' }),
})

const secured = { security: [{ bearerAuth: [] }] }

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'Cours-Alygne — Auth API',
    version: '1.0.0',
    description:
      'Socle pédagogique complet : comptes, JWT, sessions, vérification email, récupération du mot de passe et RBAC.',
  },
  servers: [
    { url: 'http://localhost:3000/api', description: 'Développement local' },
    // {url: 'http://localhost:3001/api', description: 'Prod'}
  ],
  tags: [
    { name: 'System' },
    { name: 'Authentication' },
    { name: 'Profile' },
    { name: 'Sessions' },
    { name: 'Users administration' },
    { name: 'Authorization demos' },
    { name: "Courses", description: "Cours, Modules, Lessons" },
    { name: 'Enrollments' },
    { name: 'Lives', description: 'Planification, accès et modération des cours en direct' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      ApiError: {
        type: 'object',
        required: ['success', 'error', 'request_id'],
        properties: {
          success: { type: 'boolean', const: false },
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: { type: 'string', example: 'VALIDATION_ERROR' },
              message: { type: 'string' },
              details: {},
            },
          },
          request_id: { type: 'string', format: 'uuid' },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ['admin', 'teacher', 'learner'] },
          is_active: { type: 'boolean' },
          email_verified: { type: 'boolean' },
          email_verified_at: { type: ['string', 'null'], format: 'date-time' },
          last_login_at: { type: ['string', 'null'], format: 'date-time' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      TokenPair: {
        type: 'object',
        properties: {
          access_token: { type: 'string' },
          refresh_token: { type: 'string' },
          token_type: { type: 'string', const: 'Bearer' },
          expires_in: { type: 'integer', example: 900 },
          session_id: { type: 'string', format: 'uuid' },
        },
      },
      Session: {
        type: 'object',
        properties: {
          session_id: { type: 'string', format: 'uuid' },
          ip_address: { type: ['string', 'null'] },
          user_agent: { type: ['string', 'null'] },
          last_used_at: { type: 'string', format: 'date-time' },
          expires_at: { type: 'string', format: 'date-time' },
          is_current: { type: 'boolean' },
        },
      },
      RegisterInput: {
        type: 'object',
        required: ['name', 'email', 'password', 'password_confirmation'],
        properties: {
          name: { type: 'string', example: 'Awa Ndiaye' },
          email: { type: 'string', format: 'email', example: 'awa@example.com' },
          password: { type: 'string', format: 'password', example: 'Secret123!' },
          password_confirmation: {
            type: 'string',
            format: 'password',
            example: 'Secret123!',
          },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'awa@example.com' },
          password: { type: 'string', format: 'password', example: 'Secret123!' },
        },
      },
      RefreshInput: {
        type: 'object',
        required: ['refresh_token'],
        properties: { refresh_token: { type: 'string' } },
      },
      ForgotPasswordInput: {
        type: 'object',
        required: ['email'],
        properties: { email: { type: 'string', format: 'email' } },
      },
      ResetPasswordInput: {
        type: 'object',
        required: ['token', 'password', 'password_confirmation'],
        properties: {
          token: { type: 'string' },
          password: { type: 'string', format: 'password' },
          password_confirmation: { type: 'string', format: 'password' },
        },
      },
      VerifyEmailInput: {
        type: 'object',
        required: ['token'],
        properties: { token: { type: 'string' } },
      },
      UpdateProfileInput: {
        type: 'object',
        required: ['name'],
        properties: { name: { type: 'string' } },
      },
      ChangePasswordInput: {
        type: 'object',
        required: ['current_password', 'password', 'password_confirmation'],
        properties: {
          current_password: { type: 'string', format: 'password' },
          password: { type: 'string', format: 'password' },
          password_confirmation: { type: 'string', format: 'password' },
        },
      },
      ChangeEmailInput: {
        type: 'object',
        required: ['email', 'current_password'],
        properties: {
          email: { type: 'string', format: 'email' },
          current_password: { type: 'string', format: 'password' },
        },
      },
      DeactivateAccountInput: {
        type: 'object',
        required: ['current_password', 'confirmation'],
        properties: {
          current_password: { type: 'string', format: 'password' },
          confirmation: { type: 'string', const: 'DESACTIVER' },
        },
      },
      UpdateUserRoleInput: {
        type: 'object',
        required: ['role'],
        properties: {
          role: { type: 'string', enum: ['admin', 'teacher', 'learner'] },
        },
      },
      UpdateUserActiveInput: {
        type: 'object',
        required: ['is_active'],
        properties: {
          is_active: { type: 'boolean' },
        },
      },
      CreateUserInput: {
        allOf: [
          { $ref: '#/components/schemas/RegisterInput' },
          {
            type: 'object',
            required: ['role'],
            properties: {
              role: { type: 'string', enum: ['admin', 'teacher', 'learner'] },
              is_active: { type: 'boolean', default: true },
              email_verified: { type: 'boolean', default: false },
            },
          },
        ],
      },
      AddCourse: {
        type: 'object',
        required: ['titre', 'description', 'imageUrl', 'categoryId'],
        properties: {
          titre: { type: 'string', example: 'Cours Example' },
          description: { type: 'string', example: 'Descripton cours example' },
          imageUrl: { type: 'string', example: 'https://picsum.photos/400/300' },
          categoryId: { type: 'number', example: 1 },
        }
      },
      updateCourse: {
        type: 'object',
        properties: {
          titre: { type: 'string', example: 'Cours udpdated' },
          description: { type: 'string', example: 'Descripton cours updated' },
        }
      },
      Module: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          courseId: { type: 'integer', example: 12 },
          titre: { type: 'string', example: 'Module 1 : Les bases' },
          position: { type: 'integer', example: 0 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      CreateModuleInput: {
        type: 'object',
        required: ['titre'],
        properties: {
          titre: { type: 'string', maxLength: 120, example: 'Module 1 : Les bases' },
        },
      },
      Lesson: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          moduleId: { type: 'integer', example: 1 },
          titre: { type: 'string', example: 'Leçon 1' },
          contenu: { type: ['string', 'null'] },
          duree: { type: ['integer', 'null'], example: 15 },
          position: { type: 'integer', example: 0 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      CreateLessonInput: {
        type: 'object',
        required: ['titre'],
        properties: {
          titre: { type: 'string', maxLength: 120, example: 'Leçon 1' },
          contenu: { type: ['string', 'null'] },
          duree: { type: ['integer', 'null'], example: 15 },
        },
      },
      Enrollment: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          courseId: { type: 'integer', example: 12 },
          userId: { type: 'string', format: 'uuid' },
          enrolledAt: { type: 'string', format: 'date-time' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      EnrollmentWithUser: {
        allOf: [
          { $ref: '#/components/schemas/Enrollment' },
          {
            type: 'object',
            properties: {
              user: {
                type: 'object',
                nullable: true,
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                },
              },
            },
          },
        ],
      },
      MyEnrollmentResponse: {
        allOf: [
          { $ref: '#/components/schemas/Enrollment' },
          {
            type: 'object',
            properties: {
              course: { $ref: '#/components/schemas/Course' },
              stats: {
                type: 'object',
                properties: {
                  total_modules: { type: 'integer', example: 3 },
                  total_lessons: { type: 'integer', example: 15 },
                },
              },
            },
          },
        ],
      },
      EnrollUserInput: {
        type: 'object',
        required: ['userId'],
        properties: {
          userId: { type: 'string', format: 'uuid', example: '123e4567-e89b-12d3-a456-426614174000' },
        },
      },
      ProgressInput: {
        type: 'object',
        required: ['isCompleted'],
        properties: {
          isCompleted: { type: 'boolean', example: true },
        },
      },
      LessonProgress: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          enrollmentId: { type: 'integer', example: 1 },
          lessonId: { type: 'integer', example: 5 },
          isCompleted: { type: 'boolean', example: true },
          completedAt: { type: ['string', 'null'], format: 'date-time' },
        },
      },
      Live: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          courseId: { type: 'integer', example: 12 },
          teacherId: { type: 'string', format: 'uuid' },
          titre: { type: 'string', example: 'Live de présentation' },
          slug: { type: 'string', example: 'live-de-presentation-12345' },
          scheduledAt: { type: 'string', format: 'date-time' },
          startedAt: { type: ['string', 'null'], format: 'date-time' },
          endedAt: { type: ['string', 'null'], format: 'date-time' },
          status: { type: 'string', enum: ['scheduled', 'live', 'ended'] },
          roomName: { type: 'string', example: 'live-12-12345' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      CreateLiveInput: {
        type: 'object',
        required: ['courseId', 'titre', 'scheduledAt'],
        properties: {
          courseId: { type: 'integer', example: 12 },
          titre: { type: 'string', example: 'Live de présentation' },
          scheduledAt: { type: 'string', format: 'date-time', example: '2026-12-01T14:00:00.000Z' },
        },
      },
      JoinLiveInput: {
        type: 'object',
        required: ['nom', 'email'],
        properties: {
          nom: { type: 'string', example: 'Jean Dupont' },
          email: { type: 'string', format: 'email', example: 'jean@example.com' },
        },
      },
      LiveTokenInput: {
        type: 'object',
        required: ['ticket'],
        properties: {
          ticket: { type: 'string', example: 'uuid-ticket-1234' },
        },
      },
      PresentationRequestInput: {
        type: 'object',
        required: ['ticket'],
        properties: {
          ticket: { type: 'string', example: 'uuid-ticket-1234' },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        operationId: 'health',
        summary: 'Vérifie le processus HTTP',
        responses: { '200': { description: 'API disponible' } },
      },
    },
    '/health/database': {
      get: {
        tags: ['System'],
        operationId: 'databaseHealth',
        summary: 'Vérifie la connexion MySQL',
        responses: { '200': { description: 'MySQL disponible' }, '500': error('MySQL indisponible') },
      },
    },
    '/auth/register': {
      post: {
        tags: ['Authentication'],
        operationId: 'register',
        summary: 'Crée un compte apprenant et une première session',
        requestBody: body('RegisterInput'),
        responses: {
          '201': { description: 'Compte créé' },
          '400': error('Données invalides'),
          '409': error('Email déjà utilisé'),
          '429': error('Trop de tentatives'),
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Authentication'],
        operationId: 'login',
        summary: 'Ouvre une session',
        requestBody: body('LoginInput'),
        responses: {
          '200': { description: 'Utilisateur et paire de jetons' },
          '401': error('Identifiants invalides'),
          '429': error('Compte ou IP limité'),
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Authentication'],
        operationId: 'refresh',
        summary: 'Effectue la rotation du refresh token',
        requestBody: body('RefreshInput'),
        responses: {
          '200': { description: 'Nouvelle paire de jetons' },
          '401': error('Jeton invalide, expiré ou réutilisé'),
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Authentication'],
        operationId: 'logout',
        summary: 'Révoque la session du refresh token',
        requestBody: body('RefreshInput'),
        responses: { '200': { description: 'Déconnexion idempotente' } },
      },
    },
    '/auth/forgot-password': {
      post: {
        tags: ['Authentication'],
        operationId: 'forgotPassword',
        summary: 'Demande un lien sans révéler si le compte existe',
        requestBody: body('ForgotPasswordInput'),
        responses: { '202': { description: 'Demande acceptée' }, '429': error('Limite atteinte') },
      },
    },
    '/auth/reset-password': {
      post: {
        tags: ['Authentication'],
        operationId: 'resetPassword',
        summary: 'Consomme un token et remplace le mot de passe',
        requestBody: body('ResetPasswordInput'),
        responses: { '200': { description: 'Mot de passe modifié' }, '410': error('Token expiré ou utilisé') },
      },
    },
    '/auth/email/verify': {
      post: {
        tags: ['Authentication'],
        operationId: 'verifyEmail',
        summary: 'Vérifie une adresse avec un token à usage unique',
        requestBody: body('VerifyEmailInput'),
        responses: { '200': { description: 'Adresse vérifiée' }, '410': error('Token expiré ou utilisé') },
      },
    },
    '/auth/me': {
      get: {
        ...secured,
        tags: ['Profile'],
        operationId: 'me',
        summary: 'Retourne le profil courant',
        responses: { '200': { description: 'Profil' }, '401': error('Non authentifié') },
      },
    },
    '/auth/profile': {
      patch: {
        ...secured,
        tags: ['Profile'],
        operationId: 'updateProfile',
        summary: 'Modifie le nom du profil',
        requestBody: body('UpdateProfileInput'),
        responses: { '200': { description: 'Profil modifié' }, '401': error('Non authentifié') },
      },
    },
    '/auth/password': {
      patch: {
        ...secured,
        tags: ['Profile'],
        operationId: 'changePassword',
        summary: 'Change le mot de passe et révoque toutes les sessions',
        requestBody: body('ChangePasswordInput'),
        responses: { '200': { description: 'Mot de passe modifié' }, '401': error('Mot de passe actuel incorrect') },
      },
    },
    '/auth/email/change': {
      post: {
        ...secured,
        tags: ['Profile'],
        operationId: 'changeEmail',
        summary: 'Change l’email, révoque les sessions et demande une vérification',
        requestBody: body('ChangeEmailInput'),
        responses: { '200': { description: 'Adresse modifiée' }, '409': error('Adresse déjà utilisée') },
      },
    },
    '/auth/email/verification-notification': {
      post: {
        ...secured,
        tags: ['Profile'],
        operationId: 'resendVerification',
        summary: 'Renvoie le lien de vérification',
        responses: { '202': { description: 'Demande acceptée' }, '429': error('Limite atteinte') },
      },
    },
    '/auth/logout-all': {
      post: {
        ...secured,
        tags: ['Sessions'],
        operationId: 'logoutAll',
        summary: 'Révoque toutes les sessions',
        responses: { '200': { description: 'Toutes les sessions sont révoquées' } },
      },
    },
    '/auth/sessions': {
      get: {
        ...secured,
        tags: ['Sessions'],
        operationId: 'listSessions',
        summary: 'Liste les appareils connectés',
        responses: { '200': { description: 'Sessions actives' } },
      },
    },
    '/auth/sessions/{sessionId}': {
      delete: {
        ...secured,
        tags: ['Sessions'],
        operationId: 'revokeSession',
        summary: 'Révoque une session appartenant au compte',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Session révoquée' }, '404': error('Session introuvable') },
      },
    },
    '/auth/account': {
      delete: {
        ...secured,
        tags: ['Profile'],
        operationId: 'deactivateAccount',
        summary: 'Désactive le compte après confirmation',
        requestBody: body('DeactivateAccountInput'),
        responses: {
          '200': { description: 'Compte désactivé' },
          '400': error('Confirmation invalide'),
          '401': error('Mot de passe actuel incorrect'),
          '403': error('Action interdite'),
        },
      },
    },
    '/users': {
      get: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'listUsers',
        summary: 'Liste, filtre et pagine les utilisateurs',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          {
            name: 'per_page',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
          },
          { name: 'search', in: 'query', schema: { type: 'string', maxLength: 100 } },
          {
            name: 'role',
            in: 'query',
            schema: { type: 'string', enum: ['admin', 'teacher', 'learner'] },
          },
          { name: 'is_active', in: 'query', schema: { type: 'boolean' } },
          { name: 'is_verified', in: 'query', schema: { type: 'boolean' } },
        ],
        responses: { '200': { description: 'Liste paginée' }, '403': error('Admin requis') },
      },
      post: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'createUser',
        summary: 'Crée un utilisateur avec un rôle',
        requestBody: body('CreateUserInput'),
        responses: { '201': { description: 'Utilisateur créé' }, '409': error('Email utilisé') },
      },
    },
    '/users/{id}': {
      get: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'showUser',
        summary: 'Affiche un utilisateur',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Utilisateur' }, '404': error('Introuvable') },
      },
    },
    '/users/{id}/role': {
      patch: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'updateUserRole',
        summary: 'Modifie le rôle et révoque les sessions',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: body('UpdateUserRoleInput'),
        responses: { '200': { description: 'Rôle modifié' }, '403': error('Dernier admin protégé') },
      },
    },
    '/users/{id}/active': {
      patch: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'updateUserStatus',
        summary: 'Active ou désactive un compte',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: body('UpdateUserActiveInput'),
        responses: { '200': { description: 'Statut modifié' }, '403': error('Action interdite') },
      },
    },
    '/users/{id}/revoke-sessions': {
      post: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'adminRevokeSessions',
        summary: 'Révoque toutes les sessions d’un utilisateur',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Sessions révoquées' } },
      },
    },
    '/users/{id}/security-events': {
      get: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'listSecurityEvents',
        summary: 'Liste les derniers événements d’authentification',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Événements' } },
      },
    },
    '/demo/authenticated': {
      get: {
        ...secured,
        tags: ['Authorization demos'],
        operationId: 'demoAuthenticated',
        summary: 'Démontre authenticate',
        responses: { '200': { description: 'Autorisé' }, '401': error('Non authentifié') },
      },
    },
    '/demo/verified': {
      get: {
        ...secured,
        tags: ['Authorization demos'],
        operationId: 'demoVerified',
        summary: 'Démontre requireVerifiedEmail',
        responses: { '200': { description: 'Autorisé' }, '403': error('Email non vérifié') },
      },
    },
    '/demo/admin': {
      get: {
        ...secured,
        tags: ['Authorization demos'],
        operationId: 'demoAdmin',
        summary: 'Démontre authorize(admin)',
        responses: { '200': { description: 'Autorisé' }, '403': error('Rôle insuffisant') },
      },
    },
    '/demo/teaching-team': {
      get: {
        ...secured,
        tags: ['Authorization demos'],
        operationId: 'demoTeachingTeam',
        summary: 'Démontre authorize(admin, teacher)',
        responses: { '200': { description: 'Autorisé' }, '403': error('Rôle insuffisant') },
      },
    },
    '/courses': {
      get: {
        tags: ['Courses'],
        summary: 'Liste des cours',
        responses: { '200': { description: 'liste pagine', '429': error('Trop de requette') } }
      },
      post: {
        ...secured,
        tags: ['Courses'],
        summary: 'Ajout de cours',
        requestBody: body('AddCourse'),
        responses: { '200': { description: 'Ajout avec success', '429': { description: error('TRop de requette') } } },
      }
    },
    '/courses/{id}': {
      get: {
        tags: ['Courses'],
        summary: 'Detail cours',
        parameters: [{ name: 'id', in: 'path', schema: { type: 'integer', minimum: 1 } }],
        responses: { '200': { description: 'detail cours', '249': { description: 'Trop de requette' } } }
      },
      patch: {
        ...secured,
        tags: ['Courses'],
        summary: 'Modification cours',
        requestBody: body('updateCourse'),
        parameters: [{ name: 'id', in: 'path', schema: { type: 'integer', minimum: 1 } }],
        responses: { '200': { description: 'detail cours', '249': { description: 'Trop de requette' } } }
      },
      delete: {
        ...secured,
        tags: ['Courses'],
        summary: 'Suppresion de cours',
        parameters: [{ name: 'id', in: 'path', schema: { type: 'integer', minimum: 1 } }],
        responses: { '200': { description: 'Supression cours', '249': { description: 'Trop de requette' } } }

      }
    },
    '/courses/{id}/publish': {
      post: {
        ...secured,
        tags: ['Courses'],
        summary: 'Publier un cours',
        parameters: [{ name: 'id', in: 'path', schema: { type: 'integer', minimum: 1 } }],
        responses: { '200': { description: 'Cours publie..' } }
      }
    },
    '/courses/{id}/modules': {
      post: {
        ...secured,
        tags: ['Courses'],
        operationId: 'addModule',
        summary: 'Ajoute un module à un cours',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: body('CreateModuleInput'),
        responses: {
          '201': {
            description: 'Module créé',
            ...json({ $ref: '#/components/schemas/Module' }),
          },
          '400': error('Données invalides'),
          '403': error('Non propriétaire'),
          '404': error('Cours introuvable'),
          '429': error('Trop de requêtes'),
        },
      },
    },
    '/courses/modules/{moduleId}/lessons': {
      post: {
        ...secured,
        tags: ['Courses'],
        operationId: 'addLesson',
        summary: 'Ajoute une leçon à un module',
        parameters: [
          { name: 'moduleId', in: 'path', required: true, schema: { type: 'integer' } },
        ],
        requestBody: body('CreateLessonInput'),
        responses: {
          '201': {
            description: 'Leçon créée',
            ...json({ $ref: '#/components/schemas/Lesson' }),
          },
          '400': error('Données invalides'),
          '403': error('Non propriétaire du cours'),
          '404': error('Module introuvable'),
          '429': error('Trop de requêtes'),
        },
      },
    },
    '/courses/{courseId}/enroll': {
      post: {
        ...secured,
        tags: ['Enrollments'],
        operationId: 'enrollSelf',
        summary: 'Auto-inscription à un cours',
        description: "Permet à un utilisateur authentifié de s'inscrire lui-même à un cours publié.",
        parameters: [
          { name: 'courseId', in: 'path', required: true, schema: { type: 'integer' } },
        ],
        responses: {
          '201': {
            description: 'Inscription réussie',
            ...json({ $ref: '#/components/schemas/Enrollment' }),
          },
          '401': error('Non authentifié'),
          '403': error('Cours non publié'),
          '404': error('Cours introuvable'),
          '409': error('Déjà inscrit à ce cours'),
          '429': error('Trop de requêtes'),
        },
      },
    },
    '/courses/{courseId}/enrollments': {
      get: {
        ...secured,
        tags: ['Enrollments'],
        operationId: 'listCourseEnrollments',
        summary: 'Liste les inscrits à un cours',
        description: 'Réservé au professeur propriétaire du cours.',
        parameters: [
          { name: 'courseId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'per_page', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Recherche par nom ou email' },
        ],
        responses: {
          '200': {
            description: 'Liste paginée des inscrits',
            ...json({
              type: 'object',
              properties: {
                success: { type: 'boolean', const: true },
                data: { type: 'array', items: { $ref: '#/components/schemas/EnrollmentWithUser' } },
                pagination: { $ref: '#/components/schemas/Pagination' },
              },
            }),
          },
          '403': error('Accès refusé (non propriétaire)'),
          '404': error('Cours introuvable'),
        },
      },
      post: {
        ...secured,
        tags: ['Enrollments'],
        operationId: 'enrollStudentByTeacher',
        summary: 'Inscrit manuellement un apprenant',
        description: 'Permet à un professeur d\'inscrire un apprenant spécifique à son cours.',
        parameters: [
          { name: 'courseId', in: 'path', required: true, schema: { type: 'integer' } },
        ],
        requestBody: body('EnrollUserInput'),
        responses: {
          '201': {
            description: 'Apprenant inscrit avec succès',
            ...json({ $ref: '#/components/schemas/Enrollment' }),
          },
          '400': error('Données invalides'),
          '403': error('Accès refusé (non propriétaire)'),
          '404': error('Cours ou utilisateur introuvable'),
          '409': error('Apprenant déjà inscrit'),
        },
      },
    },
    '/courses/enrollments/me': {
      get: {
        ...secured,
        tags: ['Enrollments'],
        operationId: 'listMyEnrollments',
        summary: 'Mes inscriptions',
        description: 'Retourne la liste des cours auxquels l\'utilisateur connecté est inscrit, avec les statistiques.',
        responses: {
          '200': {
            description: 'Liste des inscriptions de l\'utilisateur',
            ...json({
              type: 'array',
              items: { $ref: '#/components/schemas/MyEnrollmentResponse' },
            }),
          },
          '401': error('Non authentifié'),
        },
      },
    },
    '/enrollments/{enrollmentId}/lessons/{lessonId}/progress': {
      put: {
        ...secured,
        tags: ['Enrollments'],
        operationId: 'updateLessonProgress',
        summary: 'Met à jour la progression sur une leçon',
        description: 'Permet à un apprenant de marquer une leçon comme terminée ou non.',
        parameters: [
          { name: 'enrollmentId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'lessonId', in: 'path', required: true, schema: { type: 'integer' } },
        ],
        requestBody: body('ProgressInput'),
        responses: {
          '200': {
            description: 'Progression mise à jour',
            ...json({ $ref: '#/components/schemas/LessonProgress' }),
          },
          '403': error('Cette inscription ne vous appartient pas'),
          '404': error('Inscription ou leçon introuvable'),
        },
      },
    },
    '/lives': {
      post: {
        ...secured,
        tags: ['Lives'],
        operationId: 'createLive',
        summary: 'Planifie un live',
        requestBody: body('CreateLiveInput'),
        responses: {
          '201': {
            description: 'Live planifié avec succès',
            ...json({ $ref: '#/components/schemas/Live' }),
          },
          '400': error('Données invalides'),
          '403': error('Non propriétaire du cours'),
          '404': error('Cours introuvable'),
        },
      },
    },
    '/lives/public/{slug}/join': {
      post: {
        tags: ['Lives'],
        operationId: 'joinPublicLive',
        summary: 'Inscrit un invité par nom et email',
        parameters: [
          { name: 'slug', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: body('JoinLiveInput'),
        responses: {
          '201': { description: 'Inscription en salle d\'attente réussie, renvoie le ticket' },
          '400': error('Données invalides'),
          '404': error('Live introuvable'),
        },
      },
    },
    '/lives/{sessionId}/start': {
      post: {
        ...secured,
        tags: ['Lives'],
        operationId: 'startLive',
        summary: 'Démarre la salle LiveKit',
        parameters: [
          { name: 'sessionId', in: 'path', required: true, schema: { type: 'integer' } },
        ],
        responses: {
          '200': { description: 'Live démarré, renvoie le token Admin et l\'URL LiveKit' },
          '403': error('Vous n\'êtes pas le créateur de ce live'),
          '404': error('Live introuvable'),
        },
      },
    },
    '/lives/{sessionId}/participants/{participantId}/admit': {
      post: {
        ...secured,
        tags: ['Lives'],
        operationId: 'admitParticipant',
        summary: 'Accepte un participant en salle d\'attente',
        parameters: [
          { name: 'sessionId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'participantId', in: 'path', required: true, schema: { type: 'integer' } },
        ],
        responses: {
          '200': { description: 'Participant admis avec succès' },
          '403': error('Accès refusé'),
          '404': error('Live ou participant introuvable'),
        },
      },
    },
    '/lives/participant/token': {
      post: {
        tags: ['Lives'],
        operationId: 'getParticipantToken',
        summary: 'Échange un ticket admis contre un jeton LiveKit court',
        requestBody: body('LiveTokenInput'),
        responses: {
          '200': { description: 'Token LiveKit généré avec succès' },
          '400': error('Ticket invalide'),
          '403': error('Vous n\'êtes pas encore admis'),
        },
      },
    },
    '/lives/participant/presentation-requests': {
      post: {
        ...secured,
        tags: ['Lives'],
        operationId: 'requestPresentation',
        summary: 'Demande la permission de présenter son écran',
        requestBody: body('PresentationRequestInput'),
        responses: {
          '200': { description: 'Demande envoyée au professeur' },
          '400': error('Ticket invalide'),
        },
      },
    },
  },
} as const
