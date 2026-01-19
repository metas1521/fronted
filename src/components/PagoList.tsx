import React, { useEffect, useState } from 'react';
import {
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, CircularProgress, Button, TextField, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Box, Chip, Stack
} from '@mui/material';
import axios from 'axios';
import { buildApiUrl } from '../config/api';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HistoryIcon from '@mui/icons-material/History';

interface Pago {
    id: number;
    usuarioId: number;
    monto: number;
    fechaPago: string;
    tipo: string;
    estado?: string;
    fechaInicio?: string;
    fechaExpiracion?: string;
    nota?: string;
    diasRestantes?: number | null;
    creditosOtorgados?: number;
    usuario?: { username: string; nombre: string; tipo?: string; fechaAlta?: string; fechaExpiracion?: string; creditos_disponibles?: number; plan_activo?: string };
}

interface PagoStats {
    totalPagos: number;
    totalIngresos: number;
    totalIngresos30d: number;
    pendientes: number;
    vencen7d: number;
}

const addDays = (dateIso: string, days: number) => {
    const d = new Date(dateIso);
    d.setDate(d.getDate() + days);
    return d.toISOString();
};

const planPrices: Record<string, number> = {
    basico: 25,
    vip: 50,
    doxer: 75,
    hacker: 100
};

const creditPackages = [
    { monto: 20, creditos: 480, label: 'S/ 20 = 480 MC (60 consultas)' },
    { monto: 40, creditos: 960, label: 'S/ 40 = 960 MC (120 consultas)' },
    { monto: 60, creditos: 1440, label: 'S/ 60 = 1,440 MC (180 consultas)' },
    { monto: 80, creditos: 1920, label: 'S/ 80 = 1,920 MC (240 consultas)' },
    { monto: 100, creditos: 2400, label: 'S/ 100 = 2,400 MC (300 consultas)' }
];

const inferMontoFromCreditos = (creditos: number) => {
    if (!creditos || creditos <= 0) return 0;
    const entries = [...creditPackages].sort((a, b) => a.creditos - b.creditos);
    for (const e of entries) {
        if (creditos <= e.creditos) return e.monto;
    }
    const last = entries[entries.length - 1];
    return Math.ceil((creditos / last.creditos) * last.monto);
};

const daysRemaining = (iso?: string | null) => {
    if (!iso) return null;
    const diff = new Date(iso).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

const PagoList: React.FC = () => {
    const [pagos, setPagos] = useState<Pago[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchUser, setSearchUser] = useState('');
    const [tipoFilter, setTipoFilter] = useState('');
    const [estadoFilter, setEstadoFilter] = useState('');
    const [desdeFilter, setDesdeFilter] = useState('');
    const [hastaFilter, setHastaFilter] = useState('');
    const [fechaFilter, setFechaFilter] = useState('');
    const [userTypeFilter, setUserTypeFilter] = useState<'all' | 'bot' | 'web'>('all');
    const [openForm, setOpenForm] = useState(false);
    const [editPago, setEditPago] = useState<Pago | null>(null);
    const [planSeleccionado, setPlanSeleccionado] = useState<string>('basico');
    const [meses, setMeses] = useState<number>(1);
    const [modo, setModo] = useState<'plan' | 'creditos'>('plan');
    const [paqueteSeleccionado, setPaqueteSeleccionado] = useState<number>(20);
    const [stats, setStats] = useState<PagoStats | null>(null);
    const [historyOpen, setHistoryOpen] = useState(false);
    const [historyPagos, setHistoryPagos] = useState<Pago[]>([]);
    const [historyUser, setHistoryUser] = useState<string>('');

    useEffect(() => {
        const fetchPagos = async () => {
            setLoading(true);
            setError('');
            try {
                const token = localStorage.getItem('token');
                const params = userTypeFilter !== 'all' ? { userTipo: userTypeFilter } : {};
                const [resPagos, resStats] = await Promise.all([
                    axios.get(buildApiUrl('/api/pagos'), { headers: { Authorization: `Bearer ${token}` }, params }),
                    axios.get(buildApiUrl('/api/pagos/estadisticas'), { headers: { Authorization: `Bearer ${token}` } })
                ]);
                setPagos(resPagos.data);
                setStats(resStats.data);
            } catch (err: any) {
                setError('Error al cargar pagos');
            } finally {
                setLoading(false);
            }
        };
        fetchPagos();
    }, [userTypeFilter]);

    const filteredPagos = pagos.filter(p =>
        (searchUser ? (p.usuario?.username?.toLowerCase().includes(searchUser.toLowerCase()) || String(p.usuarioId) === searchUser) : true) &&
        (tipoFilter ? p.tipo === tipoFilter : true) &&
        (estadoFilter ? p.estado === estadoFilter : true) &&
        (fechaFilter ? p.fechaPago.slice(0, 10) === fechaFilter : true) &&
        (desdeFilter ? p.fechaPago.slice(0, 10) >= desdeFilter : true) &&
        (hastaFilter ? p.fechaPago.slice(0, 10) <= hastaFilter : true) &&
        (userTypeFilter === 'all'
            ? true
            : userTypeFilter === 'bot'
                ? (p.usuario?.tipo === 'telegram_bot')
                : (p.usuario?.tipo === 'web_panel'))
    );

    const withFallbacks = filteredPagos.map(p => {
        const fechaInicio = p.fechaInicio || p.usuario?.fechaAlta || '';
        const fechaExp = p.fechaExpiracion || p.usuario?.fechaExpiracion || '';
        const dias = p.diasRestantes ?? daysRemaining(fechaExp || null);
        let monto = p.monto;
        if ((!monto || monto === 0) && p.tipo === 'creditos' && (p.creditosOtorgados || p.usuario?.creditos_disponibles)) {
            monto = inferMontoFromCreditos(p.creditosOtorgados || p.usuario?.creditos_disponibles || 0);
        }
        if ((!monto || monto === 0) && planPrices[p.tipo]) {
            monto = planPrices[p.tipo];
        }
        return { ...p, fechaInicio, fechaExpiracion: fechaExp, diasRestantes: dias, creditosOtorgados: p.creditosOtorgados || 0, monto };
    });

    const handleFormClose = () => {
        setOpenForm(false);
        setEditPago(null);
    };

    const construirPayload = () => {
        const base: any = { ...(editPago || {}), estado: editPago?.estado || 'pagado' };
        if (modo === 'plan') {
            const montoCalc = planPrices[planSeleccionado] ? planPrices[planSeleccionado] * meses : base.monto || 0;
            return {
                ...base,
                tipo: planSeleccionado,
                plan_tipo: planSeleccionado,
                meses,
                monto: base.monto || montoCalc
            };
        }
        // modo creditos
        const pack = creditPackages.find(p => p.monto === paqueteSeleccionado);
        return {
            ...base,
            tipo: 'creditos',
            modo: 'creditos',
            plan_tipo: 'creditos',
            monto: base.monto || pack?.monto || paqueteSeleccionado,
            creditosOtorgados: base.creditosOtorgados || pack?.creditos || 0,
            fechaExpiracion: null
        };
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        try {
            if (editPago?.id) {
                const payload = construirPayload();
                await axios.put(buildApiUrl(`/api/pagos/${editPago.id}`), payload, { headers: { Authorization: `Bearer ${token}` } });
            } else {
                const payload = construirPayload();
                await axios.post(buildApiUrl('/api/pagos'), payload, { headers: { Authorization: `Bearer ${token}` } });
            }
            setOpenForm(false);
            setEditPago(null);
            setPlanSeleccionado('basico');
            setMeses(1);
            setModo('plan');
            setLoading(true);
            const [resPagos, resStats] = await Promise.all([
                axios.get(buildApiUrl('/api/pagos'), { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(buildApiUrl('/api/pagos/estadisticas'), { headers: { Authorization: `Bearer ${token}` } })
            ]);
            setPagos(resPagos.data);
            setStats(resStats.data);
            setLoading(false);
        } catch {
            setError('Error al guardar pago');
        }
    };

    const handleMarkPaid = async (pago: Pago) => {
        const token = localStorage.getItem('token');
        const hoy = new Date().toISOString();
        const exp = pago.fechaExpiracion || addDays(hoy, 30);
        const esCreditos = pago.tipo === 'creditos';
        const isVirtual = pago.id < 0;
        const montoCalc = pago.monto || (esCreditos ? inferMontoFromCreditos(pago.creditosOtorgados || 0) : planPrices[pago.tipo] || 0);
        try {
            if (isVirtual) {
                const payload: any = {
                    usuarioId: pago.usuarioId,
                    estado: 'pagado',
                    tipo: esCreditos ? 'creditos' : (pago.tipo === 'sin_pago' ? 'basico' : pago.tipo),
                    plan_tipo: esCreditos ? 'creditos' : (pago.tipo === 'sin_pago' ? 'basico' : pago.tipo),
                    monto: montoCalc,
                    creditosOtorgados: pago.creditosOtorgados || 0,
                    fechaInicio: pago.fechaInicio || hoy,
                    fechaPago: hoy,
                    fechaExpiracion: esCreditos ? null : exp,
                    meses: 1,
                    modo: esCreditos ? 'creditos' : 'plan'
                };
                await axios.post(buildApiUrl('/api/pagos'), payload, { headers: { Authorization: `Bearer ${token}` } });
            } else {
                await axios.put(buildApiUrl(`/api/pagos/${pago.id}`), {
                    ...pago,
                    estado: 'pagado',
                    fechaInicio: pago.fechaInicio || hoy,
                    fechaExpiracion: esCreditos ? null : exp,
                    plan_tipo: esCreditos ? 'creditos' : pago.tipo,
                    creditosOtorgados: pago.creditosOtorgados
                }, { headers: { Authorization: `Bearer ${token}` } });
            }
            const [resPagos, resStats] = await Promise.all([
                axios.get(buildApiUrl('/api/pagos'), { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(buildApiUrl('/api/pagos/estadisticas'), { headers: { Authorization: `Bearer ${token}` } })
            ]);
            setPagos(resPagos.data);
            setStats(resStats.data);
        } catch {
            setError('No se pudo marcar como pagado');
        }
    };

    const openHistory = async (pago: Pago) => {
        const token = localStorage.getItem('token');
        try {
            const res = await axios.get(buildApiUrl(`/api/pagos/usuario/${pago.usuarioId}`), { headers: { Authorization: `Bearer ${token}` } });
            setHistoryPagos(res.data);
            setHistoryUser(pago.usuario?.username || `Usuario ${pago.usuarioId}`);
            setHistoryOpen(true);
        } catch {
            setError('No se pudo cargar el historial');
        }
    };

    if (loading) return <CircularProgress />;
    if (error) return <Typography color="error">{error}</Typography>;

    return (
        <>
            {stats && (
                <Box sx={{ p: 2, mb: 2 }}>
                    <Stack direction="row" spacing={2} flexWrap="wrap">
                        <Paper sx={{ p: 2, minWidth: 180 }}>
                            <Typography variant="body2" color="text.secondary">Total ingresos</Typography>
                            <Typography variant="h6">S/ {stats.totalIngresos.toFixed(2)}</Typography>
                        </Paper>
                        <Paper sx={{ p: 2, minWidth: 180 }}>
                            <Typography variant="body2" color="text.secondary">Ingresos 30d</Typography>
                            <Typography variant="h6">S/ {stats.totalIngresos30d.toFixed(2)}</Typography>
                        </Paper>
                        <Paper sx={{ p: 2, minWidth: 150 }}>
                            <Typography variant="body2" color="text.secondary">Pagos</Typography>
                            <Typography variant="h6">{stats.totalPagos}</Typography>
                        </Paper>
                        <Paper sx={{ p: 2, minWidth: 150 }}>
                            <Typography variant="body2" color="text.secondary">Pendientes</Typography>
                            <Typography variant="h6" color="warning.main">{stats.pendientes}</Typography>
                        </Paper>
                        <Paper sx={{ p: 2, minWidth: 180 }}>
                            <Typography variant="body2" color="text.secondary">Vencen en 7d</Typography>
                            <Typography variant="h6" color="error.main">{stats.vencen7d}</Typography>
                        </Paper>
                    </Stack>
                </Box>
            )}
            <Box sx={{ p: 2, mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                <Stack direction="row" spacing={1}>
                    <Button variant={userTypeFilter === 'all' ? 'contained' : 'outlined'} onClick={() => setUserTypeFilter('all')}>Todos</Button>
                    <Button variant={userTypeFilter === 'bot' ? 'contained' : 'outlined'} onClick={() => setUserTypeFilter('bot')}>Usuarios Bot</Button>
                    <Button variant={userTypeFilter === 'web' ? 'contained' : 'outlined'} onClick={() => setUserTypeFilter('web')}>Usuarios Web</Button>
                </Stack>
                <TextField size="small" label="Usuario" placeholder="Usuario o ID" value={searchUser} onChange={e => setSearchUser(e.target.value)} sx={{ minWidth: 180 }} inputProps={{ style: { fontSize: 13 } }} />
                <TextField size="small" select label="Tipo" value={tipoFilter} onChange={e => setTipoFilter(e.target.value)} sx={{ minWidth: 140 }} inputProps={{ style: { fontSize: 13 } }}>
                    <MenuItem value="">Todos</MenuItem>
                    <MenuItem value="basico">Plan Básico</MenuItem>
                    <MenuItem value="vip">Plan VIP</MenuItem>
                    <MenuItem value="doxer">Plan Doxer</MenuItem>
                    <MenuItem value="hacker">Plan Hacker</MenuItem>
                    <MenuItem value="creditos">Créditos</MenuItem>
                </TextField>
                <TextField size="small" select label="Estado" value={estadoFilter} onChange={e => setEstadoFilter(e.target.value)} sx={{ minWidth: 140 }} inputProps={{ style: { fontSize: 13 } }}>
                    <MenuItem value="">Todos</MenuItem>
                    <MenuItem value="pagado">Pagado</MenuItem>
                    <MenuItem value="pendiente">Pendiente</MenuItem>
                    <MenuItem value="vencido">Vencido</MenuItem>
                    <MenuItem value="anulado">Anulado</MenuItem>
                </TextField>
                <TextField size="small" label="Fecha" type="date" value={fechaFilter} onChange={e => setFechaFilter(e.target.value)} sx={{ minWidth: 150 }} InputLabelProps={{ shrink: true }} inputProps={{ style: { fontSize: 13 } }} />
                <TextField size="small" label="Desde" type="date" value={desdeFilter} onChange={e => setDesdeFilter(e.target.value)} sx={{ minWidth: 150 }} InputLabelProps={{ shrink: true }} inputProps={{ style: { fontSize: 13 } }} />
                <TextField size="small" label="Hasta" type="date" value={hastaFilter} onChange={e => setHastaFilter(e.target.value)} sx={{ minWidth: 150 }} InputLabelProps={{ shrink: true }} inputProps={{ style: { fontSize: 13 } }} />
                <Button variant="contained" color="primary" startIcon={<AddIcon />} sx={{ ml: 'auto', fontSize: 14, bgcolor: '#1976D2', borderRadius: 3, textTransform: 'none', boxShadow: 1 }} onClick={() => { setEditPago({ id: 0, usuarioId: 0, monto: 0, fechaPago: new Date().toISOString(), tipo: 'plan', estado: 'pagado', creditosOtorgados: 0 }); setPlanSeleccionado('basico'); setMeses(1); setModo('plan'); setPaqueteSeleccionado(20); setOpenForm(true); }}>
                    Nuevo pago
                </Button>
            </Box>
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>ID</TableCell>
                            <TableCell>Usuario</TableCell>
                            <TableCell>Monto</TableCell>
                            <TableCell>Plan/Modo</TableCell>
                            <TableCell>Créditos</TableCell>
                            <TableCell>Estado</TableCell>
                            <TableCell>Fecha de pago</TableCell>
                            <TableCell>Inicio</TableCell>
                            <TableCell>Expira</TableCell>
                            <TableCell>Días restantes</TableCell>
                            <TableCell>Nota</TableCell>
                            <TableCell>Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {withFallbacks.map(p => (
                            <TableRow key={p.id}>
                                <TableCell>{p.id}</TableCell>
                                <TableCell>{p.usuario?.username || p.usuarioId}</TableCell>
                                <TableCell>S/ {p.monto}</TableCell>
                                <TableCell>{p.tipo}</TableCell>
                                <TableCell>{p.creditosOtorgados || ''}</TableCell>
                                <TableCell>
                                    <Chip size="small" color={p.estado === 'pagado' ? 'success' : p.estado === 'pendiente' ? 'warning' : p.estado === 'anulado' ? 'default' : 'error'} label={p.estado || 'pendiente'} />
                                </TableCell>
                                <TableCell>{p.fechaPago && p.fechaPago.slice(0, 10)}</TableCell>
                                <TableCell>{p.fechaInicio && p.fechaInicio.slice(0, 10)}</TableCell>
                                <TableCell>{p.fechaExpiracion && p.fechaExpiracion.slice(0, 10)}</TableCell>
                                <TableCell>{p.diasRestantes ?? ''}</TableCell>
                                <TableCell>{p.nota || ''}</TableCell>
                                <TableCell>
                                    <Stack direction="row" spacing={1}>
                                        <IconButton size="small" onClick={() => openHistory(p)}><HistoryIcon fontSize="small" /></IconButton>
                                        <IconButton size="small" color="success" onClick={() => handleMarkPaid(p)}><CheckCircleIcon fontSize="small" /></IconButton>
                                        <Button size="small" variant="outlined" onClick={() => {
                                            const montoCalc = p.monto || (p.tipo === 'creditos' ? inferMontoFromCreditos(p.creditosOtorgados || 0) : planPrices[p.tipo] || 0);
                                            setEditPago({ ...p, id: p.id < 0 ? 0 : p.id, monto: montoCalc, creditosOtorgados: p.creditosOtorgados || 0 });
                                            setModo(p.tipo === 'creditos' ? 'creditos' : 'plan');
                                            if (p.tipo !== 'creditos') {
                                                setPlanSeleccionado(p.tipo);
                                            } else {
                                                const pack = creditPackages.find(c => c.monto === (montoCalc || p.monto));
                                                setPaqueteSeleccionado(pack ? pack.monto : 20);
                                            }
                                            setOpenForm(true);
                                        }}>Editar</Button>
                                    </Stack>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <Dialog open={openForm} onClose={handleFormClose} maxWidth="sm" fullWidth fullScreen>
                <Box sx={{ display: 'flex', alignItems: 'center', p: 2, pb: 0 }}>
                    <IconButton onClick={handleFormClose} sx={{ mr: 1 }}><ArrowBackIcon /></IconButton>
                    <DialogTitle sx={{ flex: 1, p: 0 }}>{editPago?.id ? 'Editar pago' : 'Nuevo pago'}</DialogTitle>
                </Box>
                <form onSubmit={handleFormSubmit}>
                    <DialogContent>
                        <TextField label="Usuario ID" placeholder="ID del usuario" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} type="number" value={editPago?.usuarioId || ''} onChange={e => setEditPago({ ...editPago!, usuarioId: Number(e.target.value) })} fullWidth margin="normal" required />
                        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                            <Button variant={modo === 'plan' ? 'contained' : 'outlined'} onClick={() => setModo('plan')}>Por plan</Button>
                            <Button variant={modo === 'creditos' ? 'contained' : 'outlined'} onClick={() => setModo('creditos')}>Por créditos</Button>
                        </Stack>

                        {modo === 'plan' && (
                            <>
                                <Stack direction="row" spacing={2} sx={{ mt: 1, mb: 1 }}>
                                    <TextField label="Plan" select InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} value={planSeleccionado} onChange={e => {
                                        const val = e.target.value;
                                        setPlanSeleccionado(val);
                                        const calc = planPrices[val] ? planPrices[val] * meses : 0;
                                        setEditPago({ ...editPago!, tipo: val, monto: calc, creditosOtorgados: 0 });
                                    }} fullWidth required>
                                        <MenuItem value="basico">BÁSICO</MenuItem>
                                        <MenuItem value="vip">VIP</MenuItem>
                                        <MenuItem value="doxer">DOXER</MenuItem>
                                        <MenuItem value="hacker">HACKER</MenuItem>
                                    </TextField>
                                    <TextField label="Meses" select InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} value={meses} onChange={e => {
                                        const m = Number(e.target.value) || 1;
                                        setMeses(m);
                                        const calc = planPrices[planSeleccionado] ? planPrices[planSeleccionado] * m : 0;
                                        setEditPago({ ...editPago!, monto: calc });
                                    }} fullWidth required>
                                        <MenuItem value={1}>1 mes</MenuItem>
                                        <MenuItem value={2}>2 meses</MenuItem>
                                    </TextField>
                                </Stack>
                                <TextField label="Monto calculado" placeholder="0.00" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} type="number" value={editPago?.monto || 0} onChange={e => setEditPago({ ...editPago!, monto: Number(e.target.value) })} fullWidth margin="normal" required />
                            </>
                        )}

                        {modo === 'creditos' && (
                            <>
                                <TextField label="Paquete de créditos" select InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} value={paqueteSeleccionado} onChange={e => {
                                    const val = Number(e.target.value) || 20;
                                    setPaqueteSeleccionado(val);
                                    const pack = creditPackages.find(p => p.monto === val);
                                    setEditPago({ ...editPago!, tipo: 'creditos', monto: pack?.monto || val, creditosOtorgados: pack?.creditos || 0 });
                                }} fullWidth margin="normal" required>
                                    {creditPackages.map(p => (
                                        <MenuItem key={p.monto} value={p.monto}>{p.label}</MenuItem>
                                    ))}
                                </TextField>
                                <TextField label="Monto" placeholder="0.00" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} type="number" value={editPago?.monto || paqueteSeleccionado} onChange={e => setEditPago({ ...editPago!, monto: Number(e.target.value) })} fullWidth margin="normal" required />
                                <TextField label="Créditos a otorgar" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} type="number" value={editPago?.creditosOtorgados || creditPackages.find(p => p.monto === paqueteSeleccionado)?.creditos || 0} onChange={e => setEditPago({ ...editPago!, creditosOtorgados: Number(e.target.value) })} fullWidth margin="normal" required />
                            </>
                        )}
                        <TextField label="Estado" select InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} value={editPago?.estado || 'pagado'} onChange={e => setEditPago({ ...editPago!, estado: e.target.value })} fullWidth margin="normal" required>
                            <MenuItem value="pagado">Pagado</MenuItem>
                            <MenuItem value="pendiente">Pendiente</MenuItem>
                            <MenuItem value="vencido">Vencido</MenuItem>
                            <MenuItem value="anulado">Anulado</MenuItem>
                        </TextField>
                        <TextField label="Fecha de pago" type="date" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} value={editPago?.fechaPago ? editPago.fechaPago.slice(0, 10) : ''} onChange={e => setEditPago({ ...editPago!, fechaPago: e.target.value })} fullWidth margin="normal" required />
                        <TextField label="Fecha de inicio" type="date" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} value={editPago?.fechaInicio ? editPago.fechaInicio.slice(0, 10) : ''} onChange={e => setEditPago({ ...editPago!, fechaInicio: e.target.value })} fullWidth margin="normal" />
                        <TextField label="Fecha de expiración" type="date" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} value={editPago?.fechaExpiracion ? editPago.fechaExpiracion.slice(0, 10) : ''} onChange={e => setEditPago({ ...editPago!, fechaExpiracion: e.target.value })} fullWidth margin="normal" />
                        <TextField label="Nota" placeholder="Detalle u observación" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} value={editPago?.nota || ''} onChange={e => setEditPago({ ...editPago!, nota: e.target.value })} fullWidth margin="normal" multiline minRows={2} />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleFormClose} color="secondary">Cancelar</Button>
                        <Button type="submit" variant="contained" color="primary">Guardar</Button>
                    </DialogActions>
                </form>
            </Dialog>
            <Dialog open={historyOpen} onClose={() => setHistoryOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>Historial de {historyUser}</DialogTitle>
                <DialogContent>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>Monto</TableCell>
                                <TableCell>Créditos</TableCell>
                                <TableCell>Estado</TableCell>
                                <TableCell>Pago</TableCell>
                                <TableCell>Inicio</TableCell>
                                <TableCell>Expira</TableCell>
                                <TableCell>Días</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {historyPagos.map(h => (
                                <TableRow key={h.id}>
                                    <TableCell>{h.id}</TableCell>
                                    <TableCell>S/ {h.monto}</TableCell>
                                    <TableCell>{h.creditosOtorgados || ''}</TableCell>
                                    <TableCell>{h.estado}</TableCell>
                                    <TableCell>{h.fechaPago?.slice(0, 10)}</TableCell>
                                    <TableCell>{h.fechaInicio?.slice(0, 10)}</TableCell>
                                    <TableCell>{h.fechaExpiracion?.slice(0, 10)}</TableCell>
                                    <TableCell>{h.diasRestantes ?? ''}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setHistoryOpen(false)}>Cerrar</Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default PagoList; 