// Recherche d'un produit par code-barres dans Open Food Facts
// (base de données mondiale, gratuite et libre : https://world.openfoodfacts.org).
// Seul le code-barres est envoyé, aucune donnée personnelle.

const FIELDS = 'product_name,product_name_fr,generic_name_fr,brands,quantity,serving_quantity,nutriments'

/**
 * @returns un aliment au format de l'app ({ name, k, p, c, f, unit?, barcode }),
 *          null si le produit n'existe pas, ou lève une erreur si pas de réseau.
 */
export async function fetchProduct(barcode) {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${FIELDS}`
  const res = await fetch(url)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Open Food Facts indisponible (${res.status})`)
  const data = await res.json()
  if (data.status !== 1 || !data.product) return null

  const pr = data.product
  const n = pr.nutriments || {}
  // Calories pour 100 g : on prend le champ en kcal, sinon on convertit depuis les kJ.
  let kcal = n['energy-kcal_100g']
  if (kcal == null && n['energy_100g'] != null) kcal = n['energy_100g'] / 4.184
  const name = [pr.product_name_fr || pr.product_name || pr.generic_name_fr, pr.brands?.split(',')[0]]
    .filter(Boolean).join(' — ') || `Produit ${barcode}`
  const round1 = (v) => Math.round((Number(v) || 0) * 10) / 10
  const serving = Number(pr.serving_quantity)

  return {
    name,
    barcode: String(barcode),
    quantity: pr.quantity || '',
    hasNutrition: kcal != null,
    k: Math.round(Number(kcal) || 0),
    p: round1(n['proteins_100g']),
    c: round1(n['carbohydrates_100g']),
    f: round1(n['fat_100g']),
    ...(serving > 0 && serving < 2000 ? { unit: { label: 'portion', g: Math.round(serving) } } : {}),
  }
}

/** Vérifie qu'un code-barres a un format plausible (EAN-8, UPC-A, EAN-13…). */
export const isBarcode = (s) => /^\d{8,14}$/.test(String(s).trim())
