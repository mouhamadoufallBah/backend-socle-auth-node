'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // ============================================
    // 0. RÉCUPÉRATION DES TEACHERS
    // ============================================
    const [teachers] = await queryInterface.sequelize.query(
      `SELECT id FROM users WHERE role = 'teacher' AND is_active = 1;`
    );

    if (!teachers || teachers.length === 0) {
      throw new Error(
        '❌ Aucun teacher actif trouvé. Lance d\'abord le seeder users.'
      );
    }

    const TEACHER_IDS = teachers.map((t) => t.id);
    console.log(`✅ ${TEACHER_IDS.length} teacher(s) trouvé(s) pour l'assignation.`);

    // ============================================
    // 1. INSERTION DES 12 CATÉGORIES
    // ============================================
    const categories = [
      { titre: 'Développement Web',          created_at: new Date(), updated_at: new Date() },
      { titre: 'Développement Mobile',       created_at: new Date(), updated_at: new Date() },
      { titre: 'Data Science',               created_at: new Date(), updated_at: new Date() },
      { titre: 'Intelligence Artificielle',  created_at: new Date(), updated_at: new Date() },
      { titre: 'Cybersécurité',              created_at: new Date(), updated_at: new Date() },
      { titre: 'Cloud Computing',            created_at: new Date(), updated_at: new Date() },
      { titre: 'DevOps',                     created_at: new Date(), updated_at: new Date() },
      { titre: 'Design & UX/UI',             created_at: new Date(), updated_at: new Date() },
      { titre: 'Marketing Digital',          created_at: new Date(), updated_at: new Date() },
      { titre: 'Business & Entrepreneuriat', created_at: new Date(), updated_at: new Date() },
      { titre: 'Réseaux & Systèmes',         created_at: new Date(), updated_at: new Date() },
      { titre: 'Blockchain & Crypto',        created_at: new Date(), updated_at: new Date() },
    ];

    await queryInterface.bulkInsert('categories', categories, {});

    // ============================================
    // 2. GÉNÉRATION DES COURS
    // ============================================
    const IMAGE_BASE = 'https://images.unsplash.com/photo-';

    const coursesByCategory = {
      1: [
        'HTML5 & CSS3 : Les Fondamentaux', 'JavaScript Moderne (ES6+)', 'React JS : Guide Complet',
        'Vue.js 3 de A à Z', 'Angular : Maîtrisez le Framework', 'Node.js & Express : API REST',
        'PHP 8 & MySQL', 'Laravel 10 : Développement Web Moderne', 'Symfony 6 : Le Framework PHP Pro',
        'Next.js 14 : Fullstack React', 'TypeScript Avancé', 'Tailwind CSS : Design Rapide',
        'GraphQL avec Apollo', 'WordPress : Création de Sites Pro', 'Django & Python Web',
        'Spring Boot pour Développeurs Java', 'Svelte : Le Framework Nouvelle Génération',
      ],
      2: [
        'Flutter & Dart : Apps iOS et Android', 'React Native : Apps Multiplateformes',
        'Swift & SwiftUI : iOS de A à Z', 'Kotlin & Android Studio', 'Ionic 7 : Apps Hybrides',
        'Xamarin : Développement Cross-Platform', 'Développer une App avec Firebase',
        'UX Mobile : Concevoir des Apps Efficaces', 'React Native avec Expo',
        'Publier son App sur App Store & Play Store',
      ],
      3: [
        'Python pour la Data Science', 'Pandas & NumPy : Analyse de Données',
        'Matplotlib & Seaborn : Visualisation', 'Machine Learning avec Scikit-Learn',
        'Deep Learning avec TensorFlow', 'PyTorch pour la Recherche', 'SQL Avancé pour Data Analysts',
        'Big Data avec Spark', 'Statistiques pour Data Science', 'R & RStudio : Analyse Statistique',
        'NLP : Traitement du Langage Naturel', 'Data Engineering avec Airflow',
        'Tableau & Power BI : Business Intelligence', 'Kaggle : Compétitions de Data Science',
      ],
      4: [
        'Introduction à l\'Intelligence Artificielle', 'ChatGPT & les LLMs : Guide Pratique',
        'Prompt Engineering Avancé', 'Computer Vision avec OpenCV', 'IA Générative : Stable Diffusion',
        'Reinforcement Learning', 'LangChain & RAG : Applications IA', 'OpenAI API : Développer avec GPT',
        'Fine-tuning de Modèles LLM', 'Éthique de l\'IA', 'Vision par Ordinateur avec YOLO',
        'Chatbots Intelligents avec Rasa',
      ],
      5: [
        'Hacking Éthique : Le Cours Complet', 'Cybersécurité pour Débutants',
        'Pentest Web : OWASP Top 10', 'Sécurité Réseau & Firewalls', 'Cryptographie Appliquée',
        'Kali Linux : Maîtrise Complète', 'Reverse Engineering', 'Sécurité des Applications Mobiles',
        'SOC Analyst : Blue Team', 'Bug Bounty : Gagner sa Vie en Trouvant des Failles',
        'Sécurité Cloud (AWS / Azure)', 'Forensics Numérique',
      ],
      6: [
        'AWS Certified Solutions Architect', 'Microsoft Azure : Guide Complet',
        'Google Cloud Platform (GCP)', 'Docker & Kubernetes pour Débutants',
        'Terraform : Infrastructure as Code', 'Serverless avec AWS Lambda',
        'AWS DevOps Engineer', 'Architecture Cloud Haute Disponibilité',
        'Migration vers le Cloud', 'Multi-Cloud : AWS + Azure + GCP',
      ],
      7: [
        'DevOps : Culture et Pratiques', 'CI/CD avec GitHub Actions', 'Jenkins : Automatisation',
        'Git & GitHub : Maîtrise Complète', 'Ansible : Configuration Management',
        'Monitoring avec Prometheus & Grafana', 'Linux pour DevOps', 'Bash Scripting Avancé',
        'GitLab CI/CD', 'SRE : Site Reliability Engineering',
        'Kubernetes Avancé', 'Observabilité & Logging avec ELK Stack',
      ],
      8: [
        'Figma : Design d\'Interfaces Modernes', 'Adobe XD : UX Design Complet',
        'UI Design : Les Principes Fondamentaux', 'UX Research : Comprendre les Utilisateurs',
        'Design System : Créer une Bibliothèque', 'Photoshop pour le Web',
        'Illustrator : Création de Logos', 'Design Thinking & Prototypage',
        'Accessibilité Web (a11y)', 'Motion Design avec After Effects',
        'Wireframing & Prototypage Rapide', 'Design d\'Interfaces Mobiles',
      ],
      9: [
        'SEO : Référencement Naturel Complet', 'Google Ads : SEA de A à Z',
        'Facebook & Instagram Ads', 'Marketing de Contenu', 'Email Marketing & Automation',
        'Growth Hacking : Stratégies Avancées', 'Copywriting : Écrire pour Convertir',
        'TikTok Marketing', 'LinkedIn B2B Marketing', 'Analytics avec Google Analytics 4',
        'Affiliation Marketing', 'Community Management',
      ],
      10: [
        'Créer son Startup : De l\'Idée au Lancement', 'Business Plan Complet',
        'Finance pour Entrepreneurs', 'Lean Startup & MVP', 'E-commerce avec Shopify',
        'Dropshipping : Guide Complet', 'Gestion de Projet Agile & Scrum',
        'Leadership & Management', 'Négociation Commerciale', 'Product Management',
        'Créer son Auto-Entreprise', 'Levée de Fonds : Pitch Deck',
      ],
      11: [
        'Cisco CCNA : Certification Complète', 'Administration Linux',
        'Windows Server 2022', 'TCP/IP : Les Fondamentaux', 'Wireshark : Analyse Réseau',
        'VMware vSphere', 'Active Directory', 'VPN & Sécurité Réseau',
        'SDN : Software Defined Networking', '5G & Réseaux Mobiles',
        'Configuration Routeurs & Switchs', 'Bash & PowerShell pour Admin Sys',
      ],
      12: [
        'Blockchain : Comprendre la Technologie', 'Ethereum & Smart Contracts',
        'Solidity : Développement de DApps', 'Bitcoin & Cryptomonnaies : Guide',
        'NFT : Créer et Vendre', 'DeFi : Finance Décentralisée',
        'Web3.js : Interagir avec la Blockchain', 'Trading de Cryptomonnaies',
        'Sécurité des Smart Contracts', 'Hardhat & Truffle : Outils Dev',
        'IPFS & Stockage Décentralisé', 'Metaverse & Réalité Virtuelle',
      ],
    };

    const descriptionsTemplates = [
      'Apprenez les bases et maîtrisez les concepts avancés grâce à des projets pratiques.',
      'Formation complète avec exercices, quiz et projets réels pour progresser rapidement.',
      'Devenez expert dans ce domaine grâce à un contenu structuré et actualisé.',
      'Cours conçu par des professionnels pour une montée en compétences immédiate.',
      'Théorie + pratique : réalisez des projets concrets et construisez votre portfolio.',
    ];

    const allCourses = [];

    Object.keys(coursesByCategory).forEach((categoryId) => {
      const titles = coursesByCategory[categoryId];

      titles.forEach((titre, index) => {
        const isPublished = index % 5 !== 0;
        const publishAt = isPublished
          ? new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000)
          : null;

        // 🎲 Assignation aléatoire d'un teacher
        const randomTeacher = TEACHER_IDS[Math.floor(Math.random() * TEACHER_IDS.length)];

        allCourses.push({
          titre,
          description: descriptionsTemplates[index % descriptionsTemplates.length],
          image_url: `${IMAGE_BASE}${1517 + index}00000000-0000-0000-0000-000000000000?w=800`,
          category_id: Number(categoryId),
          user_id: randomTeacher,
          publish_at: publishAt,
          created_at: new Date(),
          updated_at: new Date(),
        });
      });
    });

    console.log(`Total cours générés : ${allCourses.length}`);
    console.log(
      `👥 Répartition sur ${TEACHER_IDS.length} teacher(s) :`,
      TEACHER_IDS.reduce((acc, id) => {
        acc[id] = allCourses.filter((c) => c.user_id === id).length;
        return acc;
      }, {})
    );

    await queryInterface.bulkInsert('courses', allCourses, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('courses', null, {});
    await queryInterface.bulkDelete('categories', null, {});
  },
};