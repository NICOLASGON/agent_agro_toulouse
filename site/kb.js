/* Base de connaissances structurée — ENSAT / AgroToulouse
 * Interrogée côté client par l'agent d'accueil (voir app.js).
 * Source : site officiel www.ensat.fr / www.agrotoulouse.fr (synthèse du 2026-06-15).
 */
window.ENSAT_KB = {
  /* Métadonnées affichées dans l'interface */
  ecole: {
    nom: "École Nationale Supérieure Agronomique de Toulouse",
    marque: "AgroToulouse",
    slogan: "Le terreau des ingénieurs agro",
  },

  /* Entrées de connaissance.
   * tags  : mots-clés déclencheurs (seront normalisés : minuscule + sans accents)
   * titre : intitulé court de la réponse
   * a     : réponse (HTML simple autorisé)
   */
  entries: [
    {
      id: "identite",
      tags: ["presentation", "ensat", "agrotoulouse", "cest quoi", "quest ce", "presente", "presentez", "identite", "decouvrir", "presentation generale"],
      titre: "Présentation de l'école",
      a: "<strong>L'ENSAT</strong> (École Nationale Supérieure Agronomique de Toulouse), connue sous le nom d'<strong>AgroToulouse</strong>, est une grande école d'ingénieurs centenaire spécialisée en <em>agriculture, alimentation, environnement et œnologie</em>. Elle est une composante de <strong>Toulouse INP</strong> (Institut National Polytechnique de Toulouse), au sein de l'Université de Toulouse. Sa devise : « <em>le terreau des ingénieurs agro</em> »."
    },
    {
      id: "direction",
      tags: ["directeur", "direction", "dirige", "president", "purseigle", "laffaille", "responsable"],
      titre: "Direction",
      a: "Le directeur de l'école est <strong>François Purseigle</strong>, en poste depuis le <strong>1er janvier 2026</strong> pour un mandat de 5 ans. Il a succédé à Pascal Laffaille."
    },
    {
      id: "chiffres",
      tags: ["chiffres", "combien", "etudiants", "effectif", "nombre", "statistiques", "taille"],
      titre: "Chiffres clés",
      a: "L'école accueille environ <strong>860 étudiants</strong> par an. Plus de <strong>150 étudiants</strong> intègrent chaque année le cursus ingénieur agronome, et <strong>10 domaines d'approfondissement</strong> sont proposés en dernière année."
    },
    {
      id: "formation-ingenieur",
      tags: ["formation", "formations", "ingenieur", "agronome", "cursus", "diplome", "etudes", "programme", "annees", "duree", "semestres", "competences"],
      titre: "Diplôme d'ingénieur agronome",
      a: "Le cursus <strong>ingénieur agronome</strong> dure <strong>3 ans (6 semestres)</strong> :<ul><li>les 3 premiers semestres forment un <strong>tronc commun</strong> ;</li><li>les 2 derniers semestres (S9 & S10) sont consacrés à la <strong>spécialisation</strong>.</li></ul>La pédagogie vise 7 compétences (4 techniques : diagnostiquer, concevoir, produire, valider ; 3 managériales : gestion de projet, communication, conseil). Un tiers de l'enseignement repose sur des <strong>projets en situation professionnelle réelle</strong>."
    },
    {
      id: "specialisations",
      tags: ["specialisation", "specialisations", "approfondissement", "domaines", "specialite", "specialites", "derniere annee", "options"],
      titre: "Spécialisations",
      a: "En dernière année, l'école propose <strong>10 domaines d'approfondissement</strong> permettant d'affiner son projet professionnel autour de la gestion du vivant (plantes, animaux, micro-organismes), de la production, de la transformation, de l'environnement et de la durabilité. Le détail complet est présenté sur <a href='https://www.agrotoulouse.fr' target='_blank' rel='noopener'>agrotoulouse.fr</a>."
    },
    {
      id: "apprentissage",
      tags: ["apprentissage", "alternance", "apprenti", "but", "btsa", "bts", "licence professionnelle"],
      titre: "Ingénieur par apprentissage",
      a: "La <strong>formation ingénieur par apprentissage</strong> est ouverte aux titulaires d'un <strong>BUT, BTSA, BTS ou licence professionnelle</strong>, sur la base d'un projet professionnel argumenté."
    },
    {
      id: "oenologie",
      tags: ["oenologie", "oenologue", "dno", "vin", "diplome national", "viticulture"],
      titre: "Diplôme National d'Œnologue (DNO)",
      a: "Le <strong>Diplôme National d'Œnologue</strong> s'adresse aux titulaires d'une licence en sciences biologiques, chimie, biochimie ou agronomie (ou diplôme équivalent de niveau supérieur). L'œnologie est l'un des champs d'expertise historiques de l'école."
    },
    {
      id: "masters-doctorat",
      tags: ["master", "masters", "mastere", "masteres", "doctorat", "these", "phd", "recherche doctorale"],
      titre: "Masters, Mastères & Doctorat",
      a: "L'école propose des <strong>Masters</strong>, des <strong>Mastères spécialisés</strong> et le <strong>Doctorat</strong>. Le doctorat est accessible avec un Master 2, un diplôme d'ingénieur ou un diplôme étranger équivalent."
    },
    {
      id: "admissions",
      tags: ["admission", "admissions", "integrer", "candidature", "concours", "inscription", "comment entrer", "rejoindre", "postuler", "bcpst", "prepa", "iut", "candidater"],
      titre: "Admissions",
      a: "On intègre le cursus ingénieur par des voies <strong>diversifiées et sélectives</strong> : classes préparatoires <strong>BCPST</strong>, <strong>BTS/BTSA</strong>, <strong>BUT/IUT</strong>, <strong>licences (L2/L3)</strong>, ou par <strong>apprentissage</strong>. Plus de 150 étudiants entrent ainsi chaque année. Pour le DNO : licence scientifique. Pour le doctorat : Master 2 / diplôme d'ingénieur. Détails sur la page Admissions du site officiel."
    },
    {
      id: "recherche",
      tags: ["recherche", "laboratoire", "laboratoires", "labo", "inrae", "cnrs", "chaire", "agreenium"],
      titre: "Recherche",
      a: "L'école dispose de <strong>laboratoires de recherche</strong> en agriculture et sciences de l'alimentation, en partenariat avec <strong>INRAE, CNRS, Agreenium, Agropolis</strong> et l'Université de Toulouse. Elle anime des chaires d'entreprise (ex. Chaire GERMÉA avec VIVESCIA et TERRENA) et des écoles doctorales."
    },
    {
      id: "international",
      tags: ["international", "etranger", "mobilite", "echange", "erasmus", "langues", "monde"],
      titre: "International",
      a: "AgroToulouse développe des <strong>coopérations internationales</strong> et des mobilités étudiantes. Le site est disponible en français, anglais et espagnol."
    },
    {
      id: "vie-etudiante",
      tags: ["vie etudiante", "associations", "association", "club", "clubs", "vie associative", "campus", "loisirs", "sport"],
      titre: "Vie étudiante",
      a: "La <strong>vie associative</strong> est riche : nombreuses associations et clubs (par exemple un club d'improvisation), services d'accompagnement à la vie pratique et un <strong>learning center</strong> / centre de documentation."
    },
    {
      id: "entreprises",
      tags: ["entreprise", "entreprises", "stage", "stages", "professionnel", "debouches", "emploi", "partenaires", "metiers"],
      titre: "Entreprises & débouchés",
      a: "Les liens avec le monde professionnel sont forts : un tiers de la pédagogie se fait en situation professionnelle. Partenaires : <strong>VIVESCIA, TERRENA</strong> et les réseaux INRAE / CNRS / Agreenium / Agropolis. Les diplômés deviennent ingénieurs agronomes dans la production, la transformation, l'environnement, le conseil, la R&D, etc."
    },
    {
      id: "location",
      tags: ["louer", "location", "louer un espace", "espace", "espaces", "salle", "salles", "reserver", "reservation", "locaux", "amphi", "amphitheatre", "manifestation", "seminaire", "conference", "evenement", "hall", "organiser"],
      titre: "Location d'espaces",
      a: "L'école loue ses espaces (salles de réunion, amphithéâtres, salles de cours, salles de visioconférence, hall d'accueil) pour réunions, conférences, séminaires et événements.<br><br><strong>Procédure</strong> : 1) remplir le <a href='https://demarches.adullact.org/commencer/organisation_manifestations_ensat' target='_blank' rel='noopener'>formulaire en ligne</a> ; 2) consulter les documents ci-dessous ; 3) être recontacté pour finaliser les détails financiers et logistiques.<br><br><strong>Documents</strong> : <a href='/documents/catalogue-location-espaces-2025.pdf' target='_blank' rel='noopener'>Catalogue de location 2025 (PDF)</a> · <a href='/documents/procedure-demande-location.pdf' target='_blank' rel='noopener'>Procédure de demande (PDF)</a>.<br><br><strong>Contact</strong> : Service Communication &amp; Partenariats — agrotoulouse@ensat.fr — 05 34 32 39 54."
    },
    {
      id: "accreditations",
      tags: ["accreditation", "certification", "cti", "eurace", "eur-ace", "iso", "iso 9001", "qualite", "reconnu", "habilitation"],
      titre: "Accréditations",
      a: "Le diplôme est habilité par la <strong>CTI</strong> (Commission des Titres d'Ingénieur), labellisé <strong>EUR-ACE</strong>, et l'école est certifiée <strong>ISO 9001</strong>."
    },
    {
      id: "contact",
      tags: ["contact", "adresse", "telephone", "tel", "ou", "situe", "localisation", "venir", "acces", "joindre", "email", "mail"],
      titre: "Contact & accès",
      a: "<strong>Adresse</strong> : Avenue de l'Agrobiopole — BP 32607 — Auzeville-Tolosane — 31326 CASTANET-TOLOSAN Cedex.<br><strong>Téléphone</strong> : 05 34 32 39 00.<br><strong>Sites</strong> : <a href='https://www.ensat.fr' target='_blank' rel='noopener'>www.ensat.fr</a> · <a href='https://www.agrotoulouse.fr' target='_blank' rel='noopener'>www.agrotoulouse.fr</a><br>Réseaux : Facebook, Instagram, X, LinkedIn, YouTube."
    },
    {
      id: "histoire",
      tags: ["histoire", "fondation", "creation", "ancien", "centenaire", "depuis quand", "age"],
      titre: "Histoire",
      a: "AgroToulouse est une <strong>école centenaire</strong> (plus de 100 ans d'histoire), aujourd'hui composante de Toulouse INP et acteur majeur de la formation des ingénieurs agronomes en France."
    }
  ],

  /* Réseaux sociaux officiels (affichés sous forme de logos cliquables) */
  social: [
    { name: "Facebook", url: "https://www.facebook.com/INPAgroToulouse" },
    { name: "Instagram", url: "https://www.instagram.com/inpagrotoulouse/" },
    { name: "X", url: "https://twitter.com/ENSAT_INP" },
    { name: "LinkedIn", url: "https://www.linkedin.com/edu/school?id=21222" },
    { name: "YouTube", url: "https://www.youtube.com/user/CommunicationENSAT" }
  ],

  /* Suggestions affichées sous forme de puces cliquables */
  suggestions: [
    "Qu'est-ce que l'AgroToulouse ?",
    "Quelles formations proposez-vous ?",
    "Comment intégrer l'école ?",
    "Où se situe l'école ?",
    "Parlez-moi de la vie étudiante",
    "Louer une salle ou un espace"
  ],

  /* Vocabulaire « dans le périmètre » — sert au garde-fou de scope.
   * Toute question doit toucher l'un de ces thèmes pour être traitée. */
  onTopic: [
    "ensat", "agrotoulouse", "agro", "agronom", "agronomie", "ecole", "ingenieur", "ingenieurs",
    "formation", "formations", "cursus", "diplome", "diplomes", "etude", "etudes", "etudiant", "etudiante", "etudiants",
    "admission", "admissions", "concours", "candidature", "inscription", "integrer", "candidater", "postuler",
    "specialisation", "approfondissement", "specialite", "master", "mastere", "doctorat", "these",
    "oenologie", "oenologue", "dno", "vin", "viticulture", "apprentissage", "alternance",
    "recherche", "laboratoire", "labo", "inrae", "cnrs", "chaire", "stage", "stages", "entreprise", "entreprises",
    "international", "mobilite", "erasmus", "associative", "association", "club", "campus",
    "louer", "location", "espace", "espaces", "salle", "salles", "reserver", "reservation", "locaux",
    "amphi", "amphitheatre", "manifestation", "seminaire", "conference", "evenement", "hall", "organiser",
    "contact", "adresse", "telephone", "acces", "localisation", "situe", "directeur", "direction", "dirige", "purseigle",
    "histoire", "centenaire", "chiffres", "effectif", "cti", "eurace", "iso", "certification", "accreditation",
    "toulouse", "castanet", "auzeville", "alimentation", "environnement", "competence", "competences",
    "bonjour", "salut", "merci", "aide", "info", "information", "informations", "renseignement", "ecole"
  ]
};
