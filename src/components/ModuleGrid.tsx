import React, { useState } from 'react';
import { Box, Grid, Button, Dialog, AppBar, Toolbar, IconButton, Typography, TextField, List, ListItem, ListItemText } from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';

type Module = { id: string; label: string };

const modules: Module[] = [
  { id: 'reniec', label: 'RENIEC 🪪' },
  { id: 'delitos', label: 'DELITOS 👮' },
  { id: 'actas', label: 'ACTAS 📑' },
  { id: 'telefonia', label: 'TELEFONÍA 📞' },
  { id: 'certificados', label: 'CERTIFICADOS 📄' },
  { id: 'familiares', label: 'FAMILIARES 👪' },
  { id: 'sunarp', label: 'SUNARP 🏠' },
  { id: 'financiero', label: 'FINANCIERO 💳' },
  { id: 'migratorios', label: 'MIGRATORIOS 🌐' },
  { id: 'vehiculos', label: 'VEHÍCULOS 🚗' },
  { id: 'extras', label: 'EXTRAS ➕' },
  { id: 'extras_v2', label: 'EXTRAS V2 💼' },
  { id: 'extras_v3', label: 'EXTRAS V3 📑' },
];

const ModuleGrid: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(null);
  const [texto, setTexto] = useState('');
  const [sessions, setSessions] = useState<{ cq: string; modulo: string; estado: string; creada: string }[]>([]);

  const open = (id: string) => { setOpenId(id); };
  const close = () => { setOpenId(null); };

  const crearSesion = () => {
    if (!texto || !openId) return;
    const cq = `CQ_${openId.toUpperCase()}_${Math.random().toString(36).slice(2,6).toUpperCase()}`;
    setSessions([{ cq, modulo: openId, estado: 'PENDIENTE', creada: new Date().toISOString() }, ...sessions]);
    setTexto('');
  };

  return (
    <Box>
      <Grid container spacing={1}>
        {modules.map(m => (
          <Grid item xs={12} sm={6} key={m.id}>
            <Button
              variant="contained"
              onClick={() => open(m.id)}
              sx={{
                width: '100%',
                justifyContent: 'space-between',
                bgcolor: 'rgba(255,255,255,0.08)',
                color: '#fff',
                borderRadius: 2,
                px: 2,
                py: 2,
                textTransform: 'none',
                backdropFilter: 'blur(2px)',
              }}
            >
              <span style={{ fontWeight: 700, letterSpacing: .3 }}>{m.label}</span>
              <span style={{ opacity: .6 }}>[ ]</span>
            </Button>
          </Grid>
        ))}
      </Grid>

      <Dialog fullScreen open={!!openId} onClose={close}>
        <AppBar sx={{ position: 'relative', bgcolor: '#121212' }}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={close} aria-label="volver">
              <ArrowBackIosNewIcon />
            </IconButton>
            <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div">
              {modules.find(m => m.id === openId)?.label || 'Módulo'}
            </Typography>
          </Toolbar>
        </AppBar>
        <Box sx={{ p: 3 }}>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>Nueva consulta por sesión</Typography>
          <Box sx={{ display:'flex', gap: 1, mb: 2 }}>
            <TextField fullWidth size="small" placeholder="Ingrese su texto de consulta" value={texto} onChange={e=>setTexto(e.target.value)} />
            <Button variant="contained" onClick={crearSesion}>Iniciar</Button>
          </Box>
          <Typography variant="subtitle2" sx={{ opacity:.8, mb: 1 }}>Sesiones recientes</Typography>
          <List>
            {sessions.map(s => (
              <ListItem key={s.cq} divider>
                <ListItemText primary={`${s.cq} — ${s.estado}`} secondary={`Módulo: ${s.modulo} · ${new Date(s.creada).toLocaleString()}`} />
              </ListItem>
            ))}
            {sessions.length === 0 && <Typography sx={{ opacity:.6 }}>Aún no hay sesiones.</Typography>}
          </List>
        </Box>
      </Dialog>
    </Box>
  );
};

export default ModuleGrid;



