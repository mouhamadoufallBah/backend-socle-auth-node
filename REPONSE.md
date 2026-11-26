# Questions & Reponses

### 1- Donnez dans l'ordre tout les middlewares traverser par une requette post vers '/api/auth/register' depuis app.ts jusqu'a controller.

`Reponse:` requestId --> pinoHttp --> helmet --> cors --> express.json --> express.urlencoded --> createRateLimiter --> createRateLimite --> registerLimiter --> validateBody --> asyncHandler

### 2- Expliquez pourquoi authentificate n'est pas executer

`Reponse:` Parce que le middleware authentificate verifie si l'utilisateur est connecter or pour register on a pas besoin de verifier si il y a un utilisateur connecter.

### 3- Pour cette requette donne les valeurs recu par authService.register {
    "name": "   awa ndiaye   ",
    "email": "AWANDIAYE@EXAMPLE.COM",
    "password": "passer1234",
    "password_confirmation": "passer1234",
    "role": "admin",
}

`Reponse`: 
{
    name: "awa ndiaye",
    email: "awandiaye@example.com",
    password: "passer1234",
    password_confirmation: "passer1234"
}

### 4- Expliquez ce qui arrive au champs role et pourquoi le compte creer va rester apprenant

`Reponse:` Parce que notre middleware `validatebody` qui utilise zod vas renvoyer un objet data qui n'as pas password grace a `registerSchema`  et le fait le role est apprenant c'est parce que dans le notre migration la colonne role a comme default value est `learner`

### 5- Citer les 4 tables normalement alimenter par une inscription reussi

`Reponses:` user(password_hash est crypte), auth_audit_event(email_hash), refresh_tooken(token_hash est crypte), one_time_token(token_hash, context_hash sont crypte)


### 6- Pourquoi findByEmail ne suffit-il pas pour garantir l'unicite de l'email? quelle autre protection existe-t-il et quelle erreur peut elle produire?

`Reponse`: la protection a la base de donne on peut ajouter une contrainte d'unicite avec `unique`.

### 7- Apres une inscription reussi, le terminal doit afficher un log structucturer contenant uniquement:
- identifiant du compte,
- le nom du compte,
- le message nouveau compte creer.

`contrainte:` 
- aucun log si l'inscription echoue
- aucun mot de passe, email ou jeton dans ce log
- utiliser le logger du projet pas de console.log

### 8- La reponse 201 created doit contenir {Location:/api/user/{id-nouvelle-utilisateur}}


### 9- Tout les reponses creer par sendSuccess doivent inclure l'identifiant deja passe dans l'entete x-request-id:
{
    success: true,
    data: {},
    request_id: id
}


ajouter APP_VERSION valider au format (x.y.z) puis afficher la version la version et l'environment sans reveler le secret

env.ts, env.exemple et server.ts
---

### un cours est caracteriser par:
    id
    titre
    description
    imageUrl
    category_id
    user_id
    publishAt
    deletedAt
    createdAt
    updatedAt

### une categorie est caracteriser par
    id
    titre
    createdAt
    updatedAt
    

    migration -> seeder -> model -> database/model -> schema -> repository -> service -> 
    controller -> route -> app


endpoint qui commence par /test/courses  qui affiche l'ensembe des cours avec pagination la route ne neccesite pas d'authentification par defaut chaque page doit avoir 2 items
