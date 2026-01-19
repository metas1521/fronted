import React, { useMemo, useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Chip,
  FormControlLabel,
  Switch,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Stack,
  Alert,
  Divider
} from '@mui/material';
import dayjs from 'dayjs';
import axios from 'axios';
import { buildApiUrl } from '../config/api';

type AudienceFilter = 'todos' | 'activos' | 'inactivos' | 'con_plan' | 'sin_plan';
type CanalEnvio = 'bot';

type BotonCTA = { label: string; url: string };
type NotificationItem = {
  id: number;
  titulo: string;
  mensaje: string;
  audiencia: AudienceFilter;
  nivelAcceso: number | '';
  programar: boolean;
  fechaEnvio: string;
  canal: CanalEnvio;
  destinatarios: string;
  imagenUrl: string;
  botones: BotonCTA[];
};

const NotificationsPanel: React.FC = () => {
  const [titulo, setTitulo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [audiencia, setAudiencia] = useState<AudienceFilter>('todos');
  const [nivelAcceso, setNivelAcceso] = useState<number | ''>('');
  const [programar, setProgramar] = useState(false);
  const [fechaEnvio, setFechaEnvio] = useState(dayjs().add(10, 'minute').format('YYYY-MM-DDTHH:mm'));
  const [canal, setCanal] = useState<CanalEnvio>('bot');
  const [destinatarios, setDestinatarios] = useState(''); // texto libre: alias, grupos, etc.
  const [botones, setBotones] = useState<BotonCTA[]>([{ label: '', url: '' }]);

  const [lista, setLista] = useState<NotificationItem[]>([]);
  const [editId, setEditId] = useState<number | null>(null);
  const [cargando, setCargando] = useState(false);
  const [alerta, setAlerta] = useState<{ tipo: 'success' | 'error'; msg: string } | null>(null);
  const [cargandoLista, setCargandoLista] = useState(true);

  // Cargar notificaciones desde el backend al montar el componente
  useEffect(() => {
    const cargarNotificaciones = async () => {
      try {
        setCargandoLista(true);
        const response = await axios.get(buildApiUrl('/api/notificaciones'));
        const notificaciones = response.data || [];
        
        // Convertir el formato del backend al formato del frontend
        const notificacionesFormateadas: NotificationItem[] = notificaciones.map((n: any) => ({
          id: parseInt(n.id) || Date.now(),
          titulo: n.titulo || '',
          mensaje: n.mensaje || '',
          audiencia: n.filtros?.audiencia || 'todos',
          nivelAcceso: n.filtros?.nivelAcceso || '',
          programar: n.programacion?.tipo === 'programada',
          fechaEnvio: n.programacion?.fecha || n.creadaEn || new Date().toISOString(),
          canal: n.canal || 'bot',
          destinatarios: n.destinatarios || '',
          imagenUrl: n.imagenUrl || '',
          botones: Array.isArray(n.botones) ? n.botones : []
        }));
        
        // Ordenar por fecha de creación (más recientes primero)
        notificacionesFormateadas.sort((a, b) => {
          const fechaA = new Date(a.fechaEnvio).getTime();
          const fechaB = new Date(b.fechaEnvio).getTime();
          return fechaB - fechaA;
        });
        
        setLista(notificacionesFormateadas);
      } catch (err: any) {
        console.error('❌ Error cargando notificaciones:', err);
        // No mostrar error al usuario, solo usar lista vacía
      } finally {
        setCargandoLista(false);
      }
    };
    
    cargarNotificaciones();
  }, []);

  const resetForm = () => {
    setTitulo('');
    setMensaje('');
    setAudiencia('todos');
    setNivelAcceso('');
    setProgramar(false);
    setFechaEnvio(dayjs().add(10, 'minute').format('YYYY-MM-DDTHH:mm'));
    setCanal('bot');
    setDestinatarios('');
    setBotones([{ label: '', url: '' }]);
    setEditId(null);
  };

  const enviar = async () => {
    setCargando(true);
    setAlerta(null);
    try {
      // Usar automáticamente la imagen local notificacion.png
      const imagenUrl = buildApiUrl('/files/assets/notificacion.png');
      
      const payload = {
        titulo,
        mensaje,
        canal,
        filtros: {
          audiencia,
          nivelAcceso: nivelAcceso === '' ? null : nivelAcceso,
        },
        destinatarios,
        imagenUrl,
        botones: botones.filter((b) => b.label && b.url),
        programacion: programar
          ? {
              tipo: 'programada',
              fecha: fechaEnvio,
            }
          : { tipo: 'inmediata' },
      };

      const response = await axios.post(buildApiUrl('/api/notificaciones/enviar'), payload);
      
      // Recargar notificaciones desde el backend para mantener sincronización
      try {
        const notifResponse = await axios.get(buildApiUrl('/api/notificaciones'));
        const notificaciones = notifResponse.data || [];
        const notificacionesFormateadas: NotificationItem[] = notificaciones.map((n: any) => ({
          id: parseInt(n.id) || Date.now(),
          titulo: n.titulo || '',
          mensaje: n.mensaje || '',
          audiencia: n.filtros?.audiencia || 'todos',
          nivelAcceso: n.filtros?.nivelAcceso || '',
          programar: n.programacion?.tipo === 'programada',
          fechaEnvio: n.programacion?.fecha || n.creadaEn || new Date().toISOString(),
          canal: n.canal || 'bot',
          destinatarios: n.destinatarios || '',
          imagenUrl: n.imagenUrl || '',
          botones: n.botones || []
        }));
        notificacionesFormateadas.sort((a, b) => {
          const fechaA = new Date(a.fechaEnvio).getTime();
          const fechaB = new Date(b.fechaEnvio).getTime();
          return fechaB - fechaA;
        });
        setLista(notificacionesFormateadas);
      } catch (err) {
        console.error('Error recargando notificaciones:', err);
        // Si falla, agregar localmente
        const nuevo: NotificationItem = {
          id: editId ?? Date.now(),
          titulo,
          mensaje,
          audiencia,
          nivelAcceso,
          programar,
          fechaEnvio,
          canal,
          destinatarios,
          imagenUrl: buildApiUrl('/files/assets/notificacion.png'),
          botones: botones.filter((b) => b.label || b.url),
        };
        setLista((prev) => {
          if (editId) {
            return prev.map((i) => (i.id === editId ? nuevo : i));
          }
          return [nuevo, ...prev];
        });
      }
      
      setAlerta({ tipo: 'success', msg: `Notificación encolada. Se enviará a ${response.data?.totalUsuarios || 0} usuarios.` });
      resetForm();
    } catch (err: any) {
      setAlerta({ tipo: 'error', msg: 'No se pudo enviar la notificación' });
      console.error('❌ Error enviando notificación', err);
    } finally {
      setCargando(false);
    }
  };

  const editar = (item: NotificationItem) => {
    setTitulo(item.titulo);
    setMensaje(item.mensaje);
    setAudiencia(item.audiencia);
    setNivelAcceso(item.nivelAcceso);
    setProgramar(item.programar);
    setFechaEnvio(item.fechaEnvio);
    setCanal(item.canal);
    setDestinatarios(item.destinatarios);
    setBotones(item.botones.length ? item.botones : [{ label: '', url: '' }]);
    setEditId(item.id);
  };

  const eliminar = async (id: number) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta notificación?')) {
      return;
    }
    
    try {
      setCargando(true);
      // Llamar al backend para eliminar
      await axios.delete(buildApiUrl(`/api/notificaciones/${id}`));
      
      // Recargar notificaciones desde el backend para mantener sincronización
      try {
        const notifResponse = await axios.get(buildApiUrl('/api/notificaciones'));
        const notificaciones = notifResponse.data || [];
        const notificacionesFormateadas: NotificationItem[] = notificaciones.map((n: any) => ({
          id: parseInt(n.id) || Date.now(),
          titulo: n.titulo || '',
          mensaje: n.mensaje || '',
          audiencia: n.filtros?.audiencia || 'todos',
          nivelAcceso: n.filtros?.nivelAcceso || '',
          programar: n.programacion?.tipo === 'programada',
          fechaEnvio: n.programacion?.fecha || n.creadaEn || new Date().toISOString(),
          canal: n.canal || 'bot',
          destinatarios: n.destinatarios || '',
          imagenUrl: n.imagenUrl || '',
          botones: Array.isArray(n.botones) ? n.botones : []
        }));
        notificacionesFormateadas.sort((a, b) => {
          const fechaA = new Date(a.fechaEnvio).getTime();
          const fechaB = new Date(b.fechaEnvio).getTime();
          return fechaB - fechaA;
        });
        setLista(notificacionesFormateadas);
        setAlerta({ tipo: 'success', msg: 'Notificación eliminada correctamente' });
      } catch (err) {
        console.error('Error recargando notificaciones después de eliminar:', err);
        // Si falla la recarga, eliminar localmente como fallback
        setLista((prev) => prev.filter((i) => i.id !== id));
        setAlerta({ tipo: 'success', msg: 'Notificación eliminada (recarga manual recomendada)' });
      }
    } catch (err: any) {
      console.error('❌ Error eliminando notificación:', err);
      setAlerta({ tipo: 'error', msg: 'No se pudo eliminar la notificación' });
    } finally {
      setCargando(false);
    }
  };

  const botonesValidos = useMemo(
    () => botones.filter((b) => b.label || b.url),
    [botones]
  );

  const setBotonField = (index: number, field: 'label' | 'url', value: string) => {
    setBotones((prev) => {
      const copia = [...prev];
      copia[index] = { ...copia[index], [field]: value };
      return copia;
    });
  };

  const agregarBoton = () => {
    if (botones.length >= 3) return;
    setBotones((prev) => [...prev, { label: '', url: '' }]);
  };

  const quitarBoton = (index: number) => {
    setBotones((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Notificaciones</Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Envía avisos a usuarios del bot. Filtra audiencia, define botones y programa envíos.
      </Typography>

      {alerta && (
        <Alert severity={alerta.tipo} sx={{ mb: 2 }}>
          {alerta.msg}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              label="Título"
              fullWidth
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              label="Mensaje"
              fullWidth
              multiline
              minRows={4}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
            />

            <TextField
              label="Destinatarios específicos (IDs o usernames)"
              fullWidth
              sx={{ mt: 2 }}
              value={destinatarios}
              onChange={(e) => setDestinatarios(e.target.value)}
              placeholder="Ej: 1234567890, @Bmrx15, 7464487350 (separar por comas o saltos de línea)"
              helperText="Ingresa user_id numérico (para usuarios externos) o usernames (con @). Los user_id funcionan incluso si el usuario no está en la BD."
              multiline
              minRows={2}
            />

            <Box sx={{ mt: 2, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">
                📷 Imagen: Se usará automáticamente <strong>notificacion.png</strong> desde assets
              </Typography>
            </Box>

            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2">Botones (hasta 3)</Typography>
              <Stack spacing={1} sx={{ mt: 1 }}>
                {botones.map((b, idx) => (
                  <Stack direction="row" spacing={1} key={idx}>
                    <TextField
                      label="Texto"
                      value={b.label}
                      onChange={(e) => setBotonField(idx, 'label', e.target.value)}
                      size="small"
                    />
                    <TextField
                      label="URL"
                      value={b.url}
                      onChange={(e) => setBotonField(idx, 'url', e.target.value)}
                      size="small"
                      fullWidth
                    />
                    <Button
                      onClick={() => quitarBoton(idx)}
                      color="error"
                      variant="outlined"
                      size="small"
                      disabled={botones.length === 1}
                    >
                      Quitar
                    </Button>
                  </Stack>
                ))}
              </Stack>
              <Button onClick={agregarBoton} sx={{ mt: 1 }} disabled={botones.length >= 3}>
                Agregar botón
              </Button>
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <Stack spacing={2}>
              <FormControl fullWidth>
                <InputLabel id="audiencia-label">Audiencia</InputLabel>
                <Select
                  labelId="audiencia-label"
                  value={audiencia}
                  label="Audiencia"
                  onChange={(e) => setAudiencia(e.target.value as AudienceFilter)}
                >
                  <MenuItem value="todos">Todos</MenuItem>
                  <MenuItem value="activos">Activos</MenuItem>
                  <MenuItem value="inactivos">Inactivos</MenuItem>
                  <MenuItem value="con_plan">Con plan</MenuItem>
                  <MenuItem value="sin_plan">Sin plan</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel id="nivel-label">Nivel de acceso (opcional)</InputLabel>
                <Select
                  labelId="nivel-label"
                  value={nivelAcceso}
                  label="Nivel de acceso (opcional)"
                  onChange={(e) => setNivelAcceso(e.target.value === '' ? '' : Number(e.target.value))}
                  displayEmpty
                >
                  <MenuItem value="">(Todos)</MenuItem>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <MenuItem key={n} value={n}>{n}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel id="canal-label">Canal de envío</InputLabel>
                <Select
                  labelId="canal-label"
                  value={canal}
                  label="Canal de envío"
                  onChange={(e) => setCanal(e.target.value as CanalEnvio)}
                >
                  <MenuItem value="bot">Bot</MenuItem>
                </Select>
              </FormControl>

              <Divider />

              <FormControlLabel
                control={<Switch checked={programar} onChange={(e) => setProgramar(e.target.checked)} />}
                label="Programar envío"
              />
              {programar && (
                <TextField
                  label="Fecha y hora"
                  type="datetime-local"
                  value={fechaEnvio}
                  onChange={(e) => setFechaEnvio(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
              )}

              <Stack direction="row" spacing={1} flexWrap="wrap">
                <Chip label="Inmediato" color={programar ? 'default' : 'success'} onClick={() => setProgramar(false)} />
                <Chip label="Programado" color={programar ? 'primary' : 'default'} onClick={() => setProgramar(true)} />
              </Stack>

              <Button
                variant="contained"
                onClick={enviar}
                disabled={!titulo || !mensaje || cargando}
              >
                {editId ? 'Guardar cambios' : programar ? 'Programar' : 'Enviar ahora'}
              </Button>
              {editId && (
                <Button variant="text" onClick={resetForm}>
                  Cancelar edición
                </Button>
              )}
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Lista local de notificaciones creadas (mock) */}
      <Paper sx={{ mt: 3, p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Notificaciones {cargandoLista && '(cargando...)'}
        </Typography>
        {cargandoLista ? (
          <Typography variant="body2" color="text.secondary">
            Cargando notificaciones...
          </Typography>
        ) : lista.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Aún no hay notificaciones. Crea una y se listará aquí.
          </Typography>
        ) : null}
        <Stack spacing={2} sx={{ mt: 2 }}>
          {lista.map((n) => (
            <Paper key={n.id} sx={{ p: 2 }} variant="outlined">
              <Grid container spacing={1}>
                <Grid item xs={12} md={8}>
                  <Typography variant="subtitle1">{n.titulo}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>
                    {n.mensaje}
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 1 }}>
                    <Chip label={`Audiencia: ${n.audiencia}`} />
                    <Chip label={n.nivelAcceso ? `Nivel: ${n.nivelAcceso}` : 'Nivel: todos'} />
                    <Chip label={n.programar ? `Programado: ${n.fechaEnvio}` : 'Envío inmediato'} />
                    <Chip label={`Canal: ${n.canal}`} />
                    {n.destinatarios && <Chip label={`Dest: ${n.destinatarios}`} />}
                    {n.imagenUrl && <Chip label="Imagen adjunta" />}
                    {n.botones.length > 0 && <Chip label={`Botones: ${n.botones.length}`} />}
                  </Stack>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Stack direction="row" spacing={1} sx={{ mt: { xs: 1, md: 0 } }}>
                    <Button size="small" variant="outlined" onClick={() => editar(n)}>
                      Editar
                    </Button>
                    <Button size="small" variant="contained" onClick={() => editar(n)}>
                      Reenviar
                    </Button>
                    <Button size="small" color="error" onClick={() => eliminar(n.id)}>
                      Eliminar
                    </Button>
                  </Stack>
                  {n.botones.length > 0 && (
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="caption">Botones:</Typography>
                      <Stack spacing={0.5}>
                        {n.botones.map((b, idx) => (
                          <Typography variant="caption" key={idx}>
                            • {b.label}: {b.url}
                          </Typography>
                        ))}
                      </Stack>
                    </Box>
                  )}
                  {n.imagenUrl && (
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="caption">Imagen:</Typography>
                      <Typography variant="caption" sx={{ wordBreak: 'break-all' }}>
                        {n.imagenUrl}
                      </Typography>
                    </Box>
                  )}
                </Grid>
              </Grid>
            </Paper>
          ))}
        </Stack>
      </Paper>
    </Box>
  );
};

export default NotificationsPanel;

