// Exercices de salle les plus courants, en français.
// Les images viennent de free-exercise-db (domaine public) :
// https://github.com/yuhonas/free-exercise-db — "db" = identifiant dans cette base.
//
// mode : 'charge' = kg × répétitions • 'pdc' = poids du corps (répétitions, + lest optionnel)
//        'temps' = secondes (gainage) • 'cardio' = minutes (+ km optionnel)

export const GROUPS = [
  { id: 'pecs', label: 'Pectoraux', color: '#ff2bd6' },
  { id: 'dos', label: 'Dos', color: '#00e5ff' },
  { id: 'epaules', label: 'Épaules', color: '#ff7a18' },
  { id: 'biceps', label: 'Biceps', color: '#8b5cf6' },
  { id: 'triceps', label: 'Triceps', color: '#b98bff' },
  { id: 'jambes', label: 'Jambes', color: '#b6ff3b' },
  { id: 'fessiers', label: 'Fessiers & ischios', color: '#22f5a0' },
  { id: 'abdos', label: 'Abdos', color: '#ffe14d' },
  { id: 'cardio', label: 'Cardio', color: '#ff4d6d' },
]
export const groupOf = (id) => GROUPS.find((g) => g.id === id) || { id, label: 'Autre', color: '#9b93c4' }

const E = (id, name, group, db, muscles, mode = 'charge') => ({ id, name, group, db, muscles, mode })

export const EXERCISES = [
  // Pectoraux
  E('dc-barre', 'Développé couché (barre)', 'pecs', 'Barbell_Bench_Press_-_Medium_Grip', 'Pectoraux, triceps, épaules'),
  E('dc-halteres', 'Développé couché (haltères)', 'pecs', 'Dumbbell_Bench_Press', 'Pectoraux, triceps'),
  E('di-barre', 'Développé incliné (barre)', 'pecs', 'Barbell_Incline_Bench_Press_-_Medium_Grip', 'Haut des pectoraux, épaules'),
  E('di-halteres', 'Développé incliné (haltères)', 'pecs', 'Incline_Dumbbell_Press', 'Haut des pectoraux'),
  E('dc-machine', 'Développé machine (chest press)', 'pecs', 'Leverage_Chest_Press', 'Pectoraux'),
  E('dc-smith', 'Développé couché (Smith)', 'pecs', 'Smith_Machine_Bench_Press', 'Pectoraux, triceps'),
  E('ecarte-halteres', 'Écarté couché (haltères)', 'pecs', 'Dumbbell_Flyes', 'Pectoraux'),
  E('pec-deck', 'Pec deck (butterfly)', 'pecs', 'Butterfly', 'Pectoraux'),
  E('vis-a-vis', 'Écarté poulie vis-à-vis', 'pecs', 'Cable_Crossover', 'Pectoraux'),
  E('dips-pecs', 'Dips (pectoraux)', 'pecs', 'Dips_-_Chest_Version', 'Bas des pectoraux, triceps', 'pdc'),
  E('pompes', 'Pompes', 'pecs', 'Pushups', 'Pectoraux, triceps', 'pdc'),

  // Dos
  E('tractions', 'Tractions', 'dos', 'Pullups', 'Grand dorsal, biceps', 'pdc'),
  E('chin-up', 'Tractions supination (chin-up)', 'dos', 'Chin-Up', 'Grand dorsal, biceps', 'pdc'),
  E('tirage-vertical', 'Tirage vertical (poulie haute)', 'dos', 'Wide-Grip_Lat_Pulldown', 'Grand dorsal'),
  E('tirage-serre', 'Tirage vertical prise serrée', 'dos', 'Close-Grip_Front_Lat_Pulldown', 'Grand dorsal'),
  E('tirage-horizontal', 'Tirage horizontal (poulie basse)', 'dos', 'Seated_Cable_Rows', 'Milieu du dos'),
  E('rowing-barre', 'Rowing barre', 'dos', 'Bent_Over_Barbell_Row', 'Milieu du dos, grand dorsal'),
  E('rowing-haltere', 'Rowing haltère un bras', 'dos', 'One-Arm_Dumbbell_Row', 'Milieu du dos, grand dorsal'),
  E('rowing-t', 'Rowing T-bar', 'dos', 'T-Bar_Row_with_Handle', 'Milieu du dos'),
  E('rowing-machine', 'Rowing machine', 'dos', 'Leverage_High_Row', 'Milieu du dos'),
  E('souleve-terre', 'Soulevé de terre', 'dos', 'Barbell_Deadlift', 'Lombaires, fessiers, ischios'),
  E('pullover', 'Pull-over haltère', 'dos', 'Bent-Arm_Dumbbell_Pullover', 'Grand dorsal, pectoraux'),
  E('lombaires', 'Extensions lombaires', 'dos', 'Hyperextensions_Back_Extensions', 'Lombaires', 'pdc'),
  E('shrug', 'Shrugs (haltères)', 'dos', 'Dumbbell_Shrug', 'Trapèzes'),

  // Épaules
  E('dm-barre', 'Développé militaire (barre)', 'epaules', 'Standing_Military_Press', 'Épaules, triceps'),
  E('dm-halteres', 'Développé épaules (haltères)', 'epaules', 'Seated_Dumbbell_Press', 'Épaules, triceps'),
  E('dm-machine', 'Développé épaules (machine)', 'epaules', 'Machine_Shoulder_Military_Press', 'Épaules'),
  E('arnold', 'Développé Arnold', 'epaules', 'Arnold_Dumbbell_Press', 'Épaules'),
  E('elevations-laterales', 'Élévations latérales', 'epaules', 'Side_Lateral_Raise', 'Épaules (côté)'),
  E('laterales-poulie', 'Élévations latérales (poulie)', 'epaules', 'Cable_Seated_Lateral_Raise', 'Épaules (côté)'),
  E('elevations-frontales', 'Élévations frontales', 'epaules', 'Front_Dumbbell_Raise', 'Épaules (avant)'),
  E('oiseau', 'Oiseau (haltères)', 'epaules', 'Reverse_Flyes', 'Arrière d\'épaule'),
  E('face-pull', 'Face pull', 'epaules', 'Face_Pull', 'Arrière d\'épaule, trapèzes'),
  E('rowing-menton', 'Rowing menton', 'epaules', 'Standing_Dumbbell_Upright_Row', 'Épaules, trapèzes'),

  // Biceps
  E('curl-barre', 'Curl barre', 'biceps', 'Barbell_Curl', 'Biceps'),
  E('curl-ez', 'Curl barre EZ', 'biceps', 'EZ-Bar_Curl', 'Biceps'),
  E('curl-halteres', 'Curl haltères', 'biceps', 'Dumbbell_Bicep_Curl', 'Biceps'),
  E('curl-marteau', 'Curl marteau', 'biceps', 'Hammer_Curls', 'Biceps, avant-bras'),
  E('curl-pupitre', 'Curl pupitre', 'biceps', 'Preacher_Curl', 'Biceps'),
  E('curl-concentre', 'Curl concentré', 'biceps', 'Concentration_Curls', 'Biceps'),
  E('curl-poulie', 'Curl poulie', 'biceps', 'Standing_Biceps_Cable_Curl', 'Biceps'),

  // Triceps
  E('pushdown', 'Extension triceps poulie (barre)', 'triceps', 'Triceps_Pushdown', 'Triceps'),
  E('pushdown-corde', 'Extension triceps poulie (corde)', 'triceps', 'Triceps_Pushdown_-_Rope_Attachment', 'Triceps'),
  E('barre-front', 'Barre au front', 'triceps', 'EZ-Bar_Skullcrusher', 'Triceps'),
  E('ext-nuque', 'Extension nuque (corde)', 'triceps', 'Cable_Rope_Overhead_Triceps_Extension', 'Triceps'),
  E('dc-serre', 'Développé couché prise serrée', 'triceps', 'Close-Grip_Barbell_Bench_Press', 'Triceps, pectoraux'),
  E('dips-triceps', 'Dips (triceps)', 'triceps', 'Dips_-_Triceps_Version', 'Triceps', 'pdc'),
  E('dips-banc', 'Dips entre deux bancs', 'triceps', 'Bench_Dips', 'Triceps', 'pdc'),

  // Jambes
  E('squat', 'Squat (barre)', 'jambes', 'Barbell_Squat', 'Quadriceps, fessiers'),
  E('front-squat', 'Front squat', 'jambes', 'Front_Barbell_Squat', 'Quadriceps'),
  E('goblet', 'Goblet squat', 'jambes', 'Goblet_Squat', 'Quadriceps, fessiers'),
  E('presse', 'Presse à cuisses', 'jambes', 'Leg_Press', 'Quadriceps, fessiers'),
  E('hack-squat', 'Hack squat', 'jambes', 'Hack_Squat', 'Quadriceps'),
  E('fentes', 'Fentes (haltères)', 'jambes', 'Dumbbell_Lunges', 'Quadriceps, fessiers'),
  E('bulgare', 'Squat bulgare', 'jambes', 'Split_Squat_with_Dumbbells', 'Quadriceps, fessiers'),
  E('leg-extension', 'Leg extension', 'jambes', 'Leg_Extensions', 'Quadriceps'),
  E('mollets-debout', 'Mollets debout', 'jambes', 'Standing_Calf_Raises', 'Mollets'),
  E('mollets-assis', 'Mollets assis', 'jambes', 'Seated_Calf_Raise', 'Mollets'),

  // Fessiers & ischios
  E('sdt-roumain', 'Soulevé de terre roumain', 'fessiers', 'Romanian_Deadlift', 'Ischio-jambiers, fessiers'),
  E('leg-curl-allonge', 'Leg curl allongé', 'fessiers', 'Lying_Leg_Curls', 'Ischio-jambiers'),
  E('leg-curl-assis', 'Leg curl assis', 'fessiers', 'Seated_Leg_Curl', 'Ischio-jambiers'),
  E('hip-thrust', 'Hip thrust', 'fessiers', 'Barbell_Hip_Thrust', 'Fessiers'),
  E('good-morning', 'Good morning', 'fessiers', 'Good_Morning', 'Ischio-jambiers, lombaires'),

  // Abdos
  E('gainage', 'Gainage (planche)', 'abdos', 'Plank', 'Abdominaux, sangle', 'temps'),
  E('crunch-poulie', 'Crunch à la poulie', 'abdos', 'Cable_Crunch', 'Abdominaux'),
  E('crunch-machine', 'Crunch machine', 'abdos', 'Ab_Crunch_Machine', 'Abdominaux'),
  E('releve-jambes', 'Relevés de jambes suspendu', 'abdos', 'Hanging_Leg_Raise', 'Abdominaux', 'pdc'),
  E('roulette', 'Roulette à abdos', 'abdos', 'Ab_Roller', 'Abdominaux', 'pdc'),
  E('russian-twist', 'Russian twist', 'abdos', 'Russian_Twist', 'Obliques', 'pdc'),

  // Cardio
  E('tapis', 'Tapis de course', 'cardio', 'Running_Treadmill', 'Cardio', 'cardio'),
  E('marche-inclinee', 'Marche inclinée (tapis)', 'cardio', 'Walking_Treadmill', 'Cardio', 'cardio'),
  E('velo', "Vélo d'appartement", 'cardio', 'Bicycling_Stationary', 'Cardio', 'cardio'),
  E('elliptique', 'Vélo elliptique', 'cardio', 'Elliptical_Trainer', 'Cardio', 'cardio'),
  E('rameur', 'Rameur', 'cardio', 'Rowing_Stationary', 'Cardio, dos', 'cardio'),
  E('escalier', 'Stairmaster (escalier)', 'cardio', 'Stairmaster', 'Cardio, jambes', 'cardio'),
  E('corde', 'Corde à sauter', 'cardio', 'Rope_Jumping', 'Cardio', 'cardio'),
]

const IMG = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'
/** Les 2 images (position de départ / d'arrivée) d'un exercice. */
export const exerciseImages = (ex) => (ex?.db ? [`${IMG}${ex.db}/0.jpg`, `${IMG}${ex.db}/1.jpg`] : [])

export const MODES = {
  charge: { label: 'Charge', fields: ['kg', 'reps'] },
  pdc: { label: 'Poids du corps', fields: ['kg', 'reps'] },
  temps: { label: 'Durée', fields: ['sec'] },
  cardio: { label: 'Cardio', fields: ['min', 'km'] },
}
