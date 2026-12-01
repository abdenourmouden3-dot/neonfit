// Scanner de code-barres : caméra du téléphone (ou saisie du numéro à la main),
// puis recherche du produit dans Open Food Facts.
// Les produits trouvés sont gardés dans "Mes aliments" : le prochain scan
// du même produit marche instantanément, même hors ligne.
import { useEffect, useId, useRef, useState } from 'react'
import { Camera, CameraOff, Search, Loader2, PackageX, WifiOff } from 'lucide-react'
import { useStore } from '../store.jsx'
import { vibrate } from './Fx.jsx'
import { fetchProduct, isBarcode } from '../lib/openfoodfacts.js'

export default function BarcodeScanner({ onFound }) {
  const s = useStore()
  const boxId = 'scan-' + useId().replace(/:/g, '')
  const scannerRef = useRef(null)
  const busy = useRef(false)
  const [status, setStatus] = useState('idle') // idle | camera | loading | notfound | nodata | offline | error
  const [message, setMessage] = useState('')
  const [code, setCode] = useState('')

  // Arrête la caméra proprement.
  const stopCamera = async () => {
    const sc = scannerRef.current
    scannerRef.current = null
    if (!sc) return
    try { if (sc.isScanning) await sc.stop() } catch { /* déjà arrêtée */ }
    try { sc.clear() } catch { /* rien à nettoyer */ }
  }
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; stopCamera() }
  }, [])

  /** Cherche le produit : d'abord dans "Mes aliments", puis sur Open Food Facts. */
  const lookup = async (barcode) => {
    if (busy.current) return
    busy.current = true
    const bc = String(barcode).trim()
    setCode(bc)
    await stopCamera()
    try {
      const known = s.state.customFoods.find((f) => f.barcode === bc)
      if (known) { vibrate(30); onFound(known); return }

      setStatus('loading')
      const product = await fetchProduct(bc)
      if (!product) { setStatus('notfound'); return }
      if (!product.hasNutrition) { setStatus('nodata'); setMessage(product.name); return }

      // On l'enregistre dans "Mes aliments" pour les prochaines fois.
      const { hasNutrition, quantity, ...food } = product
      const saved = s.addCustomFood(food)
      vibrate([20, 30, 40])
      onFound(saved)
    } catch (e) {
      setStatus(navigator.onLine ? 'error' : 'offline')
      setMessage(e.message)
    } finally {
      busy.current = false
    }
  }

  const startCamera = async () => {
    setStatus('camera')
    try {
      // Chargé seulement quand on en a besoin, pour garder l'app légère.
      const { Html5Qrcode, Html5QrcodeSupportedFormats: F } = await import('html5-qrcode')
      const sc = new Html5Qrcode(boxId, {
        verbose: false,
        formatsToSupport: [F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E],
        experimentalFeatures: { useBarCodeDetectorIfSupported: true },
      })
      scannerRef.current = sc
      await sc.start(
        { facingMode: 'environment' },
        { fps: 12, qrbox: (w, h) => ({ width: Math.min(w * 0.85, 300), height: Math.min(h * 0.45, 150) }) },
        (text) => { if (isBarcode(text)) lookup(text) },
        () => { /* aucun code dans l'image : normal, on continue */ },
      )
      // Si le panneau a été fermé pendant l'ouverture de la caméra, on l'éteint.
      if (!mounted.current) await sc.stop().catch(() => {})
    } catch (e) {
      if (!mounted.current) return
      await stopCamera()
      setStatus('error')
      setMessage(/permission|notallowed/i.test(String(e)) ? "Accès à la caméra refusé. Autorise-le dans les réglages du navigateur." : "Impossible d'ouvrir la caméra. Tape le numéro du code-barres ci-dessous.")
    }
  }

  const camOn = status === 'camera'

  return (
    <div className="col" style={{ gap: 12 }}>
      <div className={`scan-box ${camOn ? 'on' : ''}`}>
        <div id={boxId} className="scan-video" />
        {camOn && <div className="scan-laser" />}
        {!camOn && (
          <div className="scan-placeholder">
            {status === 'loading' && <><Loader2 className="spin" size={36} /><span>Recherche du produit…</span></>}
            {status === 'notfound' && <><PackageX size={36} /><span>Produit inconnu ({code}).<br />Crée-le dans l'onglet « Créer » avec l'étiquette.</span></>}
            {status === 'nodata' && <><PackageX size={36} /><span>« {message} » existe mais sans valeurs nutritionnelles.<br />Crée-le dans « Créer ».</span></>}
            {status === 'offline' && <><WifiOff size={36} /><span>Pas de réseau. Les produits déjà scannés marchent hors ligne, mais pas les nouveaux.</span></>}
            {status === 'error' && <><CameraOff size={36} /><span>{message}</span></>}
            {status === 'idle' && <><Camera size={40} /><span>Scanne le code-barres d'un paquet<br />pour avoir ses calories et macros.</span></>}
          </div>
        )}
      </div>

      {camOn
        ? <button className="btn block" onClick={() => { stopCamera(); setStatus('idle') }}><CameraOff size={18} /> Arrêter la caméra</button>
        : <button className="btn cyan block" onClick={startCamera}><Camera size={18} /> {status === 'idle' ? 'Ouvrir la caméra' : 'Scanner à nouveau'}</button>}

      <form className="row" onSubmit={(e) => { e.preventDefault(); if (isBarcode(code)) lookup(code) }}>
        <input inputMode="numeric" placeholder="ou tape le numéro (ex : 3017620422003)" value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} aria-label="Numéro du code-barres" />
        <button className="icon-btn" type="submit" disabled={!isBarcode(code)} aria-label="Chercher"><Search size={18} /></button>
      </form>
      <p className="tiny dim center">Données : Open Food Facts (base libre et gratuite). Vérifie toujours l'étiquette.</p>
    </div>
  )
}
