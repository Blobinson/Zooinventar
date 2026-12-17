export interface Tier {
  nr: number
  name: string
  art: string
  geboren: string // JJJJ-MM-TT, leer = unbekannt
  preis: number
  bemerkung: string
}

export const MAX_ALTER = 52 // älteste Elefantenkuh

// Bereinigter Access-Export. Daten gehen beim Neuladen bewusst verloren (kein Speicher).
export const startTiere: Tier[] = [
  { nr: 1, name: 'Simba', art: 'Löwe', geboren: '2015-05-21', preis: 5000, bemerkung: '' },
  { nr: 2, name: 'Nala', art: 'Tiger', geboren: '2017-07-15', preis: 6000, bemerkung: '' },
  { nr: 3, name: 'Dumbo', art: 'Elefant', geboren: '2012-12-05', preis: 15000, bemerkung: '' },
  { nr: 4, name: 'Milly', art: 'Flamingo', geboren: '', preis: 700, bemerkung: 'Geburtsjahr im Export ungültig (1025)' },
  { nr: 5, name: 'Jack', art: 'Känguru', geboren: '', preis: 3000, bemerkung: 'Herkunft Zoo Plzen, Geb. unbekannt' },
  { nr: 6, name: 'Jojo', art: 'Känguru', geboren: '', preis: 3200, bemerkung: '' },
  { nr: 7, name: 'Kiki', art: 'Giraffe', geboren: '2019-11-02', preis: 12000, bemerkung: '' },
  { nr: 8, name: 'BigMama', art: 'Gorilla', geboren: '1998-02-14', preis: 40000, bemerkung: '' },
  { nr: 9, name: 'MisterPing', art: 'Pinguin', geboren: '2021-06-01', preis: 450, bemerkung: '' },
  { nr: 10, name: 'Zorro', art: 'Zebra', geboren: '', preis: 2500, bemerkung: 'Datum im Export ungültig (31.04.2018)' },
  { nr: 11, name: 'Rhino', art: 'Nashorn', geboren: '2010-09-20', preis: 0, bemerkung: 'Preis prüfen! (Export: -200)' },
  { nr: 12, name: 'Leo', art: 'Löwe', geboren: '2020-12-24', preis: 5200.5, bemerkung: '' },
  { nr: 14, name: 'Big Ben', art: 'Elefant', geboren: '2005-08-08', preis: 18000, bemerkung: '' },
  { nr: 15, name: 'Flocke', art: 'Eisbär', geboren: '2016-12-11', preis: 9000, bemerkung: 'Abgang 2023' },
  { nr: 16, name: 'Kenzo', art: 'Tiger', geboren: '2023-03-03', preis: 6500, bemerkung: '' },
  { nr: 17, name: 'Ella', art: 'Elefant', geboren: '1974-04-17', preis: 35000, bemerkung: 'Älteste Elefantenkuh' },
  { nr: 18, name: 'Raja', art: 'Tiger', geboren: '2014-09-09', preis: 0, bemerkung: 'Geschenk Zoo Brno' },
  { nr: 19, name: 'Pünktchen', art: 'Giraffe', geboren: '', preis: 11000, bemerkung: '' },
  { nr: 20, name: 'Gustav', art: 'Gorilla', geboren: '2011-11-30', preis: 38000, bemerkung: '' },
]

export const datumAnzeigen = (iso: string) => (iso ? iso.split('-').reverse().join('.') : 'unbekannt')

export const chf = (n: number) =>
  new Intl.NumberFormat('de-CH', { style: 'currency', currency: 'CHF' }).format(n)

/** Prüft Tag/Monat/Jahr. Leer = gültig (freiwillig). Liefert Fehlertext oder ''. */
export function datumFehler(tag: string, monat: string, jahr: string, heute = new Date()): string {
  if (!tag && !monat && !jahr) return ''
  if (!tag || !monat || !jahr) return 'Bitte Tag, Monat und Jahr ausfüllen – oder alle drei leeren.'
  if (![tag, monat, jahr].every((v) => /^\d+$/.test(v))) return 'Nur Ziffern erlaubt.'
  if (jahr.length !== 4) return 'Das Jahr braucht 4 Ziffern, z. B. 2019.'
  const [t, m, j] = [+tag, +monat, +jahr]
  const d = new Date(j, m - 1, t)
  if (m < 1 || m > 12 || d.getDate() !== t || d.getMonth() !== m - 1) return 'Dieses Datum gibt es nicht.'
  if (d >= new Date(heute.getFullYear(), heute.getMonth(), heute.getDate())) return 'Das Datum muss in der Vergangenheit liegen.'
  const grenze = new Date(heute.getFullYear() - MAX_ALTER - 1, heute.getMonth(), heute.getDate())
  if (d <= grenze) return `Älter als ${MAX_ALTER} Jahre (ältestes Tier im Zoo) – wahrscheinlich ein Tippfehler.`
  return ''
}

export const toIso = (t: string, m: string, j: string) =>
  t && m && j ? `${j}-${m.padStart(2, '0')}-${t.padStart(2, '0')}` : ''
