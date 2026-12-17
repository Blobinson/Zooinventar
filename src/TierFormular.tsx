import { useRef, useState, type FormEvent } from 'react'
import { Box, Button, FormControl, FormHelperText, FormLabel, TextField, Typography } from '@mui/material'
import { datumFehler, toIso, type Tier } from './tiere.ts'

type Werte = { name: string; art: string; tag: string; monat: string; jahr: string; preis: string; bemerkung: string }
type Feld = 'name' | 'art' | 'datum' | 'preis'
const leer: Werte = { name: '', art: '', tag: '', monat: '', jahr: '', preis: '', bemerkung: '' }

function fehlerVon(w: Werte): Record<Feld, string> {
  const preis = Number(w.preis.replace(',', '.'))
  return {
    name: w.name.trim() ? '' : 'Bitte einen Namen eingeben.',
    art: w.art.trim() ? '' : 'Bitte die Tierart eingeben.',
    datum: datumFehler(w.tag, w.monat, w.jahr),
    preis: !w.preis.trim()
      ? 'Bitte einen Preis in CHF eingeben.'
      : isNaN(preis) || preis < 0
        ? 'Der Preis muss eine Zahl ab 0 sein, z. B. 5200.50.'
        : '',
  }
}

function ausTier(t: Tier | null): Werte {
  if (!t) return leer
  const [j, m, d] = t.geboren ? t.geboren.split('-') : ['', '', '']
  return { name: t.name, art: t.art, tag: d, monat: m, jahr: j, preis: String(t.preis), bemerkung: t.bemerkung }
}

interface Props {
  tier: Tier | null // gesetzt = Bearbeiten (Komponente wird per key neu aufgebaut)
  onSpeichern: (t: Omit<Tier, 'nr'>) => void
  onAbbrechen: () => void
}

export default function TierFormular({ tier, onSpeichern, onAbbrechen }: Props) {
  const [w, setW] = useState<Werte>(() => ausTier(tier))
  const [beruehrt, setBeruehrt] = useState<Partial<Record<Feld, boolean>>>({})
  const formular = useRef<HTMLFormElement>(null)
  const fehler = fehlerVon(w) // wird bei jeder Eingabe neu berechnet: Meldungen sind nie veraltet
  const datumLeer = !w.tag && !w.monat && !w.jahr

  const set = (k: keyof Werte) => (e: { target: { value: string } }) => {
    setW((alt) => ({ ...alt, [k]: e.target.value }))
    const feld: Feld = k === 'tag' || k === 'monat' || k === 'jahr' ? 'datum' : (k as Feld)
    if (k !== 'bemerkung') setBeruehrt((alt) => ({ ...alt, [feld]: true }))
  }

  // Sofortige Rückmeldung bei Fehler UND bei Richtig – mit Text, nicht nur mit Farbe
  const status = (k: Feld) => {
    const zeigen = !!beruehrt[k] && !(k === 'datum' && datumLeer)
    return { fehler: zeigen && !!fehler[k], ok: zeigen && !fehler[k] }
  }
  const props = (k: Feld, hinweis: string) => {
    const s = status(k)
    return {
      error: s.fehler,
      color: s.ok ? ('success' as const) : ('primary' as const),
      focused: s.ok || undefined,
      helperText: s.fehler ? `Fehler: ${fehler[k]}` : s.ok ? '✓ Passt' : hinweis,
    }
  }

  function absenden(ev: FormEvent) {
    ev.preventDefault()
    setBeruehrt({ name: true, art: true, datum: true, preis: true })
    const bad = (Object.keys(fehler) as Feld[]).find((k) => fehler[k])
    if (bad) {
      formular.current?.querySelector<HTMLElement>(bad === 'datum' ? '#geb-tag' : `#tier-${bad}`)?.focus()
      return
    }
    onSpeichern({
      name: w.name.trim(),
      art: w.art.trim(),
      geboren: toIso(w.tag, w.monat, w.jahr),
      preis: Number(w.preis.replace(',', '.')),
      bemerkung: w.bemerkung.trim(),
    })
    setW(leer)
    setBeruehrt({})
  }

  const d = status('datum')
  const datumTeil = (id: string, label: string, k: 'tag' | 'monat' | 'jahr', len: number) => (
    <TextField
      id={id}
      label={label}
      value={w[k]}
      onChange={set(k)}
      error={d.fehler}
      color={d.ok ? 'success' : 'primary'}
      focused={d.ok || undefined}
      slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: len, 'aria-describedby': 'geb-hilfe' } }}
    />
  )

  return (
    <Box component="form" ref={formular} noValidate onSubmit={absenden} aria-labelledby="form-titel" sx={{ display: 'grid', gap: 3 }}>
      <Typography id="form-titel" component={'h2' as const} variant="h5" sx={{ fontWeight: 700 }}>
        {tier ? `${tier.name} bearbeiten` : 'Tier erfassen'}
      </Typography>
      <Typography>Felder mit * sind Pflicht.</Typography>

      <TextField id="tier-name" label="Name" required value={w.name} onChange={set('name')} {...props('name', 'z. B. Simba')} />
      <TextField id="tier-art" label="Tierart" required value={w.art} onChange={set('art')} {...props('art', 'z. B. Löwe')} />

      <FormControl component="fieldset" error={d.fehler}>
        <FormLabel component="legend" sx={{ mb: 1, fontWeight: 700, color: 'text.primary' }}>
          Geburtstag (freiwillig)
        </FormLabel>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.6fr', gap: 1.5 }}>
          {datumTeil('geb-tag', 'Tag', 'tag', 2)}
          {datumTeil('geb-monat', 'Monat', 'monat', 2)}
          {datumTeil('geb-jahr', 'Jahr', 'jahr', 4)}
        </Box>
        <FormHelperText id="geb-hilfe" error={d.fehler} sx={{ fontSize: '0.95rem', mx: 0 }}>
          {d.fehler ? `Fehler: ${fehler.datum}` : d.ok ? '✓ Passt' : 'Muss in der Vergangenheit liegen, z. B. 21 / 05 / 2015.'}
        </FormHelperText>
        <Button
          type="button"
          size="small"
          sx={{ mt: 0.5 }}
          onClick={() => {
            setW((a) => ({ ...a, tag: '', monat: '', jahr: '' }))
            setBeruehrt((a) => ({ ...a, datum: false }))
          }}
        >
          Geburtstag löschen
        </Button>
      </FormControl>

      <TextField
        id="tier-preis"
        label="Preis in CHF"
        required
        value={w.preis}
        onChange={set('preis')}
        slotProps={{ htmlInput: { inputMode: 'decimal' } }}
        {...props('preis', 'z. B. 5200.50')}
      />
      <TextField id="tier-bemerkung" label="Bemerkung" multiline minRows={2} value={w.bemerkung} onChange={set('bemerkung')} />

      <Button type="submit" variant="contained" size="large" sx={{ py: 1.5 }}>
        {tier ? 'Änderungen speichern' : 'Tier speichern'}
      </Button>
      {tier && (
        <Button type="button" variant="outlined" size="large" onClick={onAbbrechen}>
          Abbrechen
        </Button>
      )}
    </Box>
  )
}
