import { useState } from 'react'
import { Alert, AppBar, Box, Button, Container, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import TierFormular from './TierFormular.tsx'
import { chf, datumAnzeigen, startTiere, type Tier } from './tiere.ts'
import { INVENTORY, kopfFarbe } from './theme.ts'

// Logo als SVG: Z ragt ca. zur Hälfte unter die Kopfzeile, die O-Unterkanten liegen auf deren Unterkante
function Logo() {
  return (
    <Box component="svg" aria-hidden viewBox="0 0 300 140" sx={{ position: 'absolute', left: 0, top: 16, height: 140, width: 300, overflow: 'visible' }}>
      <path d="M10 11 H92 L12 129 H94" fill="none" stroke={INVENTORY} strokeWidth="22" strokeLinejoin="miter" />
      {[150, 238].map((cx) => (
        <g key={cx} fill="none" stroke="#fff">
          <circle cx={cx} cy={40} r={38} strokeWidth="4" />
          <circle cx={cx} cy={40} r={22} strokeWidth="3" />
          <circle cx={cx} cy={40} r={7} strokeWidth="3" />
        </g>
      ))}
    </Box>
  )
}

function Kopfzeile() {
  return (
    <AppBar position="static" elevation={0} sx={{ bgcolor: kopfFarbe, color: '#fff', height: 96, mb: 12, overflow: 'visible' }}>
      <Container maxWidth="lg" sx={{ height: '100%', position: 'relative' }}>
        <Typography component={'h1' as const} sx={{ m: 0 }}>
          <Box component="span" sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
            Zoo Inventory
          </Box>
        </Typography>
        <Logo />
      </Container>
    </AppBar>
  )
}

export default function App() {
  const [tiere, setTiere] = useState<Tier[]>(startTiere) // nur im Speicher: Neuladen setzt zurück
  const [meldung, setMeldung] = useState('')

  const [bearbeitet, setBearbeitet] = useState<Tier | null>(null)
  const [zuLoeschen, setZuLoeschen] = useState<Tier | null>(null)

  function speichern(t: Omit<Tier, 'nr'>) {
    if (bearbeitet) {
      setTiere((alt) => alt.map((x) => (x.nr === bearbeitet.nr ? { ...t, nr: x.nr } : x)))
      setMeldung(`${t.name} (${t.art}) wurde aktualisiert.`)
      setBearbeitet(null)
      return
    }
    const nr = Math.max(0, ...tiere.map((x) => x.nr)) + 1
    setTiere((alt) => [...alt, { ...t, nr }])
    setMeldung(`${t.name} (${t.art}) wurde gespeichert. Das Tier hat die Nummer ${nr}.`)
  }

  function loeschen() {
    if (!zuLoeschen) return
    setTiere((alt) => alt.filter((x) => x.nr !== zuLoeschen.nr))
    if (bearbeitet?.nr === zuLoeschen.nr) setBearbeitet(null)
    setMeldung(`${zuLoeschen.name} (${zuLoeschen.art}) wurde gelöscht.`)
    setZuLoeschen(null)
  }

  return (
    <>
      <Kopfzeile />
      <Container component="main" maxWidth="lg" sx={{ pb: 8 }}>
        {/* Live-Region bleibt immer im DOM, damit Screenreader die Bestätigung vorlesen */}
        <Box role="status" aria-live="polite" sx={{ mb: meldung ? 3 : 0 }}>
          {meldung && (
            <Alert severity="success" variant="filled" onClose={() => setMeldung('')} sx={{ fontSize: '1.1rem' }}>
              {meldung}
            </Alert>
          )}
        </Box>
        <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1.6fr) minmax(0,1fr)' }, alignItems: 'start' }}>
          <Paper component="section" aria-labelledby="liste-titel" variant="outlined" sx={{ p: 3 }}>
            <Typography id="liste-titel" component={'h2' as const} variant="h5" sx={{ mb: 2, fontWeight: 700 }}>
              Tierbestand ({tiere.length})
            </Typography>
            <TableContainer>
              <Table aria-labelledby="liste-titel">
                <TableHead>
                  <TableRow>
                    {['Nr', 'Name', 'Tierart', 'Geboren', 'Preis', 'Bemerkung', 'Aktionen'].map((h) => (
                      <TableCell key={h} scope="col" sx={{ fontWeight: 700 }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tiere.map((t) => (
                    <TableRow key={t.nr}>
                      <TableCell>{t.nr}</TableCell>
                      <TableCell component="th" scope="row" sx={{ fontWeight: 700 }}>
                        {t.name}
                      </TableCell>
                      <TableCell>{t.art}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{datumAnzeigen(t.geboren)}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{chf(t.preis)}</TableCell>
                      <TableCell>{t.bemerkung}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Button size="small" onClick={() => setBearbeitet(t)} aria-label={`${t.name} bearbeiten`}>
                          Bearbeiten
                        </Button>
                        <Button size="small" color="error" onClick={() => setZuLoeschen(t)} aria-label={`${t.name} löschen`}>
                          Löschen
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <TierFormular key={bearbeitet?.nr ?? 'neu'} tier={bearbeitet} onSpeichern={speichern} onAbbrechen={() => setBearbeitet(null)} />
          </Paper>
        </Box>
      </Container>
      <Dialog open={!!zuLoeschen} onClose={() => setZuLoeschen(null)} aria-labelledby="loesch-titel">
        <DialogTitle id="loesch-titel">Tier löschen?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {zuLoeschen?.name} ({zuLoeschen?.art}) wird aus dem Inventar entfernt.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setZuLoeschen(null)} autoFocus>
            Abbrechen
          </Button>
          <Button onClick={loeschen} color="error" variant="contained">
            Löschen
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
