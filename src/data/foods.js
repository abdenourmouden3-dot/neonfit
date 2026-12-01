// Base d'aliments courants — valeurs moyennes POUR 100 g (sources : tables
// nutritionnelles type Ciqual, arrondies). k = kcal, p = protéines,
// c = glucides, f = lipides. "unit" = portion pratique (ex : 1 œuf = 50 g).

export const FOODS = [
  // Féculents
  { id: 'pates-crues', name: 'Pâtes (crues)', k: 360, p: 12.5, c: 72, f: 1.5, cat: 'Féculents' },
  { id: 'pates-cuites', name: 'Pâtes (cuites)', k: 150, p: 5.5, c: 30, f: 0.9, cat: 'Féculents' },
  { id: 'riz-cru', name: 'Riz blanc (cru)', k: 350, p: 7, c: 78, f: 0.6, cat: 'Féculents' },
  { id: 'riz-cuit', name: 'Riz blanc (cuit)', k: 130, p: 2.7, c: 28, f: 0.3, cat: 'Féculents' },
  { id: 'riz-complet', name: 'Riz complet (cuit)', k: 123, p: 2.7, c: 25.6, f: 1, cat: 'Féculents' },
  { id: 'semoule', name: 'Semoule / couscous (cuit)', k: 112, p: 3.8, c: 23, f: 0.2, cat: 'Féculents' },
  { id: 'pdt', name: 'Pomme de terre (cuite)', k: 85, p: 2, c: 18, f: 0.1, cat: 'Féculents' },
  { id: 'patate-douce', name: 'Patate douce (cuite)', k: 90, p: 2, c: 20.7, f: 0.2, cat: 'Féculents' },
  { id: 'avoine', name: "Flocons d'avoine", k: 380, p: 13, c: 60, f: 7, cat: 'Féculents', unit: { label: 'bol', g: 50 } },
  { id: 'baguette', name: 'Pain baguette', k: 270, p: 9, c: 55, f: 1.5, cat: 'Féculents', unit: { label: 'tranche', g: 30 } },
  { id: 'pain-complet', name: 'Pain complet', k: 247, p: 13, c: 41, f: 3.4, cat: 'Féculents', unit: { label: 'tranche', g: 35 } },
  { id: 'wrap', name: 'Tortilla / wrap', k: 310, p: 8.5, c: 52, f: 7.5, cat: 'Féculents', unit: { label: 'wrap', g: 60 } },
  { id: 'cereales', name: 'Céréales (corn flakes)', k: 380, p: 7, c: 84, f: 0.9, cat: 'Féculents' },
  { id: 'lentilles', name: 'Lentilles (cuites)', k: 116, p: 9, c: 20, f: 0.4, cat: 'Féculents' },
  { id: 'pois-chiches', name: 'Pois chiches (cuits)', k: 164, p: 8.9, c: 27, f: 2.6, cat: 'Féculents' },
  { id: 'haricots-rouges', name: 'Haricots rouges (cuits)', k: 127, p: 8.7, c: 22.8, f: 0.5, cat: 'Féculents' },

  // Protéines
  { id: 'poulet-cru', name: 'Blanc de poulet (cru)', k: 110, p: 23, c: 0, f: 1.5, cat: 'Protéines' },
  { id: 'poulet-cuit', name: 'Blanc de poulet (cuit)', k: 165, p: 31, c: 0, f: 3.6, cat: 'Protéines' },
  { id: 'cuisse-poulet', name: 'Cuisse de poulet (cuite, sans peau)', k: 180, p: 25, c: 0, f: 8.5, cat: 'Protéines' },
  { id: 'thon-nat', name: 'Thon au naturel (égoutté)', k: 116, p: 26, c: 0, f: 1, cat: 'Protéines', unit: { label: 'boîte', g: 112 } },
  { id: 'thon-huile', name: "Thon à l'huile (égoutté)", k: 190, p: 27, c: 0, f: 9, cat: 'Protéines' },
  { id: 'oeuf', name: 'Œuf entier', k: 143, p: 12.6, c: 0.7, f: 9.5, cat: 'Protéines', unit: { label: 'œuf', g: 50 } },
  { id: 'blanc-oeuf', name: "Blanc d'œuf", k: 52, p: 11, c: 0.7, f: 0.2, cat: 'Protéines', unit: { label: 'blanc', g: 33 } },
  { id: 'steak-5', name: 'Steak haché 5 %', k: 125, p: 21, c: 0, f: 5, cat: 'Protéines', unit: { label: 'steak', g: 100 } },
  { id: 'steak-15', name: 'Steak haché 15 %', k: 215, p: 18, c: 0, f: 15, cat: 'Protéines', unit: { label: 'steak', g: 100 } },
  { id: 'jambon', name: 'Jambon blanc', k: 115, p: 20, c: 1, f: 3.5, cat: 'Protéines', unit: { label: 'tranche', g: 40 } },
  { id: 'saumon', name: 'Saumon', k: 200, p: 20, c: 0, f: 13, cat: 'Protéines' },
  { id: 'sardines', name: "Sardines à l'huile (égouttées)", k: 210, p: 24, c: 0, f: 12.5, cat: 'Protéines' },
  { id: 'whey', name: 'Whey protéine', k: 380, p: 78, c: 7, f: 5, cat: 'Protéines', unit: { label: 'dose', g: 30 } },

  // Laitiers
  { id: 'fromage-blanc', name: 'Fromage blanc 0 %', k: 46, p: 8, c: 4, f: 0.2, cat: 'Laitiers' },
  { id: 'skyr', name: 'Skyr', k: 63, p: 11, c: 4, f: 0.2, cat: 'Laitiers', unit: { label: 'pot', g: 150 } },
  { id: 'yaourt', name: 'Yaourt nature', k: 61, p: 3.5, c: 4.7, f: 3.3, cat: 'Laitiers', unit: { label: 'pot', g: 125 } },
  { id: 'lait', name: 'Lait demi-écrémé', k: 46, p: 3.2, c: 4.8, f: 1.6, cat: 'Laitiers', unit: { label: 'verre', g: 250 } },
  { id: 'emmental', name: 'Emmental râpé', k: 380, p: 28, c: 0, f: 29, cat: 'Laitiers' },
  { id: 'mozza', name: 'Mozzarella', k: 250, p: 18, c: 2, f: 19, cat: 'Laitiers', unit: { label: 'boule', g: 125 } },

  // Légumes
  { id: 'salade', name: 'Salade verte', k: 15, p: 1.3, c: 1.5, f: 0.2, cat: 'Légumes' },
  { id: 'tomate', name: 'Tomate', k: 18, p: 0.9, c: 3.9, f: 0.2, cat: 'Légumes', unit: { label: 'tomate', g: 120 } },
  { id: 'concombre', name: 'Concombre', k: 12, p: 0.6, c: 2, f: 0.1, cat: 'Légumes' },
  { id: 'carotte', name: 'Carotte', k: 36, p: 0.8, c: 7, f: 0.3, cat: 'Légumes' },
  { id: 'brocoli', name: 'Brocoli (cuit)', k: 35, p: 2.4, c: 4.5, f: 0.4, cat: 'Légumes' },
  { id: 'haricots-verts', name: 'Haricots verts (cuits)', k: 30, p: 1.9, c: 4.5, f: 0.2, cat: 'Légumes' },
  { id: 'courgette', name: 'Courgette', k: 17, p: 1.2, c: 2.5, f: 0.3, cat: 'Légumes' },
  { id: 'poivron', name: 'Poivron', k: 27, p: 1, c: 5, f: 0.3, cat: 'Légumes' },
  { id: 'oignon', name: 'Oignon', k: 40, p: 1.1, c: 9, f: 0.1, cat: 'Légumes' },
  { id: 'mais', name: 'Maïs (conserve)', k: 86, p: 2.9, c: 15, f: 1.2, cat: 'Légumes' },
  { id: 'sauce-tomate', name: 'Sauce tomate', k: 50, p: 1.5, c: 8, f: 1.2, cat: 'Légumes' },

  // Fruits
  { id: 'banane', name: 'Banane', k: 90, p: 1.1, c: 21, f: 0.3, cat: 'Fruits', unit: { label: 'banane', g: 120 } },
  { id: 'pomme', name: 'Pomme', k: 52, p: 0.3, c: 12, f: 0.2, cat: 'Fruits', unit: { label: 'pomme', g: 150 } },
  { id: 'orange', name: 'Orange', k: 47, p: 0.9, c: 10, f: 0.1, cat: 'Fruits', unit: { label: 'orange', g: 150 } },
  { id: 'compote', name: 'Compote sans sucre ajouté', k: 50, p: 0.3, c: 11, f: 0.1, cat: 'Fruits', unit: { label: 'gourde', g: 90 } },

  // Matières grasses & extras
  { id: 'huile', name: "Huile d'olive", k: 900, p: 0, c: 0, f: 100, cat: 'Extras', unit: { label: 'c. à soupe', g: 10 } },
  { id: 'beurre', name: 'Beurre', k: 745, p: 0.7, c: 0.6, f: 82, cat: 'Extras', unit: { label: 'noisette', g: 10 } },
  { id: 'cacahuete', name: 'Beurre de cacahuète', k: 600, p: 25, c: 15, f: 50, cat: 'Extras', unit: { label: 'c. à soupe', g: 15 } },
  { id: 'amandes', name: 'Amandes', k: 600, p: 21, c: 9, f: 52, cat: 'Extras', unit: { label: 'poignée', g: 25 } },
  { id: 'mayo', name: 'Mayonnaise', k: 700, p: 1, c: 1, f: 77, cat: 'Extras', unit: { label: 'c. à soupe', g: 15 } },
  { id: 'ketchup', name: 'Ketchup', k: 110, p: 1.2, c: 25, f: 0.1, cat: 'Extras', unit: { label: 'c. à soupe', g: 15 } },
  { id: 'miel', name: 'Miel', k: 320, p: 0.3, c: 80, f: 0, cat: 'Extras', unit: { label: 'c. à café', g: 8 } },
  { id: 'choco-noir', name: 'Chocolat noir 70 %', k: 580, p: 8, c: 33, f: 43, cat: 'Extras', unit: { label: 'carré', g: 10 } },

  // Fast-food & boissons (pour rester honnête 😉)
  { id: 'pizza', name: 'Pizza', k: 260, p: 11, c: 30, f: 10, cat: 'Fast-food' },
  { id: 'kebab', name: 'Kebab (sandwich)', k: 230, p: 12, c: 22, f: 11, cat: 'Fast-food', unit: { label: 'kebab', g: 350 } },
  { id: 'burger', name: 'Burger fast-food', k: 250, p: 13, c: 25, f: 11, cat: 'Fast-food', unit: { label: 'burger', g: 200 } },
  { id: 'frites', name: 'Frites', k: 300, p: 3.4, c: 37, f: 15, cat: 'Fast-food' },
  { id: 'soda', name: 'Soda sucré', k: 42, p: 0, c: 10.6, f: 0, cat: 'Boissons', unit: { label: 'canette', g: 330 } },
  { id: 'soda-zero', name: 'Soda zéro', k: 1, p: 0, c: 0, f: 0, cat: 'Boissons', unit: { label: 'canette', g: 330 } },
  { id: 'jus-orange', name: "Jus d'orange", k: 45, p: 0.7, c: 10, f: 0.2, cat: 'Boissons', unit: { label: 'verre', g: 200 } },
]

/** Valeurs nutritionnelles pour une quantité en grammes. */
export function portion(food, grams) {
  const r = grams / 100
  return {
    kcal: Math.round(food.k * r),
    p: +(food.p * r).toFixed(1),
    c: +(food.c * r).toFixed(1),
    f: +(food.f * r).toFixed(1),
  }
}

/** Recherche insensible aux accents et à la casse. */
export const normalize = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
