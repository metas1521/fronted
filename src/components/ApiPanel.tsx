import React, { useEffect, useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    Grid,
    TextField,
    MenuItem,
    Button,
    Divider,
    Chip,
    Switch,
    FormControlLabel,
    Table,
    TableContainer,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    IconButton,
    Tooltip
} from '@mui/material';
import axios from 'axios';
import { buildApiUrl } from '../config/api';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import EditIcon from '@mui/icons-material/Edit';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import DeleteIcon from '@mui/icons-material/Delete';

interface Comando {
    id: number;
    nombre: string;
    categoria?: string | null;
}

interface ApiToken {
    id: number;
    usuarioId?: number | null;
    grupoId?: number | null;
    modo: string;
    estado: string;
    limiteDiario?: number | null;
    fechaInicio?: string | null;
    fechaExp?: string | null;
    creditos?: number | null;
    notas?: string | null;
    comandos?: { comando: Comando }[];
    token?: string;
    usuario?: {
        username?: string | null;
        user_id?: string | null;
    };
}

const ApiPanel: React.FC = () => {
    const [sinLimite, setSinLimite] = useState<boolean>(true);
    const [comandos, setComandos] = useState<Comando[]>([]);
    const [tokens, setTokens] = useState<ApiToken[]>([]);
    const [selectedComandos, setSelectedComandos] = useState<number[]>([]);
    const [modo, setModo] = useState<'plan' | 'creditos'>('plan');
    const [estado, setEstado] = useState<'activo' | 'inactivo'>('activo');
    const [usuarioId, setUsuarioId] = useState<string>('');
    const [grupoId, setGrupoId] = useState<string>('');
    const [limiteDiario, setLimiteDiario] = useState<number>(30);
    const [fechaExp, setFechaExp] = useState<string>('');
    const [duracionMeses, setDuracionMeses] = useState<number>(1);
    const [creditos, setCreditos] = useState<number>(0);
    const [notas, setNotas] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);

    const tokenHeader = () => {
        const t = localStorage.getItem('token');
        return t ? { Authorization: `Bearer ${t}` } : {};
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const [cmdRes, tokRes] = await Promise.all([
                axios.get(buildApiUrl('/api/comandos')),
                axios.get(buildApiUrl('/api/api-tokens'), { headers: tokenHeader() })
            ]);
            setComandos(cmdRes.data || []);
            setTokens(tokRes.data || []);
        } catch (e) {
            console.error('Error cargando datos de APIs', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData().catch(() => { });
    }, []);

    const resetForm = () => {
        setSinLimite(true);
        setSelectedComandos([]);
        setModo('plan');
        setEstado('activo');
        setUsuarioId('');
        setGrupoId('');
        setLimiteDiario(30);
        setFechaExp('');
        setDuracionMeses(1);
        setCreditos(0);
        setNotas('');
        setEditId(null);
    };

    const handleSave = async () => {
        const payload: any = {
            usuarioId: usuarioId ? Number(usuarioId) : null,
            grupoId: grupoId ? Number(grupoId) : null,
            modo,
            estado,
            limiteDiario: sinLimite ? 0 : limiteDiario,
            fechaExp: fechaExp || null,
            creditos,
            notas,
            comandoIds: selectedComandos
        };
        setLoading(true);
        try {
            if (editId) {
                await axios.put(buildApiUrl(`/api/api-tokens/${editId}`), payload, { headers: tokenHeader() });
            } else {
                await axios.post(buildApiUrl('/api/api-tokens'), payload, { headers: tokenHeader() });
            }
            await fetchData();
            resetForm();
        } catch (e) {
            console.error('Error guardando token API', e);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (tok: ApiToken) => {
        setEditId(tok.id);
        setModo((tok.modo as 'plan' | 'creditos') || 'plan');
        setEstado((tok.estado as 'activo' | 'inactivo') || 'activo');
        setUsuarioId(tok.usuarioId ? String(tok.usuarioId) : '');
        setGrupoId(tok.grupoId ? String(tok.grupoId) : '');
        setLimiteDiario(tok.limiteDiario || 0);
        setSinLimite(!tok.limiteDiario || tok.limiteDiario === 0);
        setFechaExp(tok.fechaExp ? tok.fechaExp.slice(0, 10) : '');
        setDuracionMeses(1);
        setCreditos(tok.creditos || 0);
        setNotas(tok.notas || '');
        setSelectedComandos((tok.comandos || []).map(c => c.comando.id));
    };

    const handleDelete = async (id: number) => {
        setLoading(true);
        try {
            await axios.delete(buildApiUrl(`/api/api-tokens/${id}`), { headers: tokenHeader() });
            await fetchData();
        } catch (e) {
            console.error('Error eliminando token API', e);
        } finally {
            setLoading(false);
        }
    };

    const toggleEstado = async (tok: ApiToken) => {
        setLoading(true);
        try {
            const nuevoEstado = tok.estado === 'activo' ? 'inactivo' : 'activo';
            await axios.put(buildApiUrl(`/api/api-tokens/${tok.id}`), { estado: nuevoEstado }, { headers: tokenHeader() });
            await fetchData();
        } catch (e) {
            console.error('Error cambiando estado', e);
        } finally {
            setLoading(false);
        }
    };

    const copyToken = async (tok: ApiToken) => {
        try {
            if (tok.token) {
                await navigator.clipboard.writeText(tok.token);
            }
        } catch (e) {
            console.error('No se pudo copiar el token', e);
        }
    };

    const buildExample = (tok: ApiToken, cmd?: Comando) => {
        // Usar la base del backend, no el host del frontend
        const backendBase = buildApiUrl('').replace(/\/$/, '');
        const comando = cmd ? cmd.nombre.replace(/^\//, '') : 'dni';
        const token = tok.token || '<token>';
        if (comando === 'dni') {
            return `curl -H "Authorization: Bearer ${token}" "${backendBase}/v1/dni?documento=44443333&numero=75807865"`;
        }
        return `curl -H "Authorization: Bearer ${token}" "${backendBase}/v1/${comando}?documento=XXXX"`;
    };

    const copyExample = async (tok: ApiToken, cmd?: Comando) => {
        try {
            await navigator.clipboard.writeText(buildExample(tok, cmd));
        } catch (e) {
            console.error('No se pudo copiar el ejemplo', e);
        }
    };

    const diasRestantes = (fecha?: string | null) => {
        if (!fecha) return '—';
        const diff = new Date(fecha).getTime() - Date.now();
        const d = Math.ceil(diff / (1000 * 60 * 60 * 24));
        return d < 0 ? 'Vencido' : `${d} días`;
    };

    const setExpiracionMeses = (meses: number) => {
        setDuracionMeses(meses);
        const base = new Date();
        const exp = new Date(base);
        exp.setMonth(exp.getMonth() + meses);
        const iso = exp.toISOString().slice(0, 10);
        setFechaExp(iso);
    };

    return (
        <Box display="flex" flexDirection="column" gap={3}>
            <Typography variant="h5" gutterBottom>APIs</Typography>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>Crear / Editar token</Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                        <TextField label="Usuario ID" placeholder="ID del usuario" value={usuarioId} onChange={e => setUsuarioId(e.target.value)} fullWidth size="small" />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField label="Grupo ID (opcional)" placeholder="ID del grupo" value={grupoId} onChange={e => setGrupoId(e.target.value)} fullWidth size="small" />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField label="Estado" select fullWidth size="small" value={estado} onChange={e => setEstado(e.target.value as any)}>
                            <MenuItem value="activo">Activo</MenuItem>
                            <MenuItem value="inactivo">Inactivo</MenuItem>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField label="Modo" select fullWidth size="small" value={modo} onChange={e => setModo(e.target.value as any)}>
                            <MenuItem value="plan">Plan</MenuItem>
                            <MenuItem value="creditos">Créditos</MenuItem>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <FormControlLabel
                            control={<Switch checked={sinLimite} onChange={(_, v) => setSinLimite(v)} />}
                            label="Sin límite diario"
                        />
                        <TextField
                            label="Límite diario (plan)"
                            type="number"
                            fullWidth
                            size="small"
                            placeholder="30"
                            disabled={sinLimite}
                            value={limiteDiario}
                            onChange={e => setLimiteDiario(Number(e.target.value))}
                            sx={{ mt: 1 }}
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField label="Expiración (plan)" type="date" fullWidth size="small" InputLabelProps={{ shrink: true }} value={fechaExp} onChange={e => setFechaExp(e.target.value)} />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField
                            label="Duración (meses)"
                            select
                            fullWidth
                            size="small"
                            value={duracionMeses}
                            onChange={e => setExpiracionMeses(Number(e.target.value))}
                        >
                            {[1, 2, 4, 6].map(m => (
                                <MenuItem key={m} value={m}>{m} mes{m > 1 ? 'es' : ''}</MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField label="Créditos (saldo)" type="number" fullWidth size="small" placeholder="0" value={creditos} onChange={e => setCreditos(Number(e.target.value))} />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField label="Token (autogenerado)" placeholder="Se generará al guardar" fullWidth size="small" disabled value={editId ? 'Se mostrará en backend' : ''} />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField label="Notas" fullWidth size="small" value={notas} onChange={e => setNotas(e.target.value)} />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            label="Comandos permitidos"
                            select
                            fullWidth
                            size="small"
                            SelectProps={{ multiple: true }}
                            value={selectedComandos}
                            onChange={e => setSelectedComandos((e.target.value as number[]) || [])}
                        >
                            {comandos.map(cmd => (
                                <MenuItem key={cmd.id} value={cmd.id}>
                                    {cmd.nombre} {cmd.categoria ? `(${cmd.categoria})` : ''}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={12}>
                        <Button variant="contained" color="primary" onClick={handleSave} disabled={loading}>
                            {editId ? 'Actualizar' : 'Guardar'}
                        </Button>
                        <Button variant="text" sx={{ ml: 2 }} onClick={resetForm}>Limpiar</Button>
                    </Grid>
                </Grid>
            </Paper>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>Tokens</Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                    Tokens con sus límites, expiración y comandos permitidos.
                </Typography>
                <Divider sx={{ my: 2 }} />
                <TableContainer sx={{ maxHeight: 420 }}>
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>Usuario</TableCell>
                                <TableCell>User ID</TableCell>
                                <TableCell>Plan/Modo</TableCell>
                                <TableCell>Inicio</TableCell>
                                <TableCell>Vence</TableCell>
                                <TableCell>Estado</TableCell>
                                <TableCell>Cmds</TableCell>
                                <TableCell>Tiempo restante</TableCell>
                                <TableCell>Token / Ejemplos</TableCell>
                                <TableCell>Acciones</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {tokens.map(tok => (
                                <TableRow key={tok.id} hover>
                                    <TableCell>#{tok.id}</TableCell>
                                    <TableCell>{tok.usuario?.username || tok.usuarioId || '-'}</TableCell>
                                    <TableCell>{tok.usuario?.user_id || tok.usuarioId || '-'}</TableCell>
                                    <TableCell>{tok.modo}</TableCell>
                                    <TableCell>{tok.fechaInicio ? tok.fechaInicio.slice(0, 10) : '—'}</TableCell>
                                    <TableCell>{tok.fechaExp ? tok.fechaExp.slice(0, 10) : '—'}</TableCell>
                                    <TableCell>{tok.estado}</TableCell>
                                    <TableCell>{(tok.comandos || []).length || 'Todos'}</TableCell>
                                    <TableCell>{diasRestantes(tok.fechaExp)}</TableCell>
                                    <TableCell>
                                        <Typography variant="body2" color="text.secondary">
                                            {tok.token || '—'}
                                        </Typography>
                                        <Box mt={1}>
                                            {((tok.comandos || []).length > 0 ? tok.comandos!.slice(0, 3) : [{ comando: { nombre: '/dni' } as Comando }]).map((c, idx) => (
                                                <Box key={idx} display="flex" alignItems="center" gap={1}>
                                                    <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                                                        {buildExample(tok, c.comando)}
                                                    </Typography>
                                                    <Tooltip title="Copiar ejemplo">
                                                        <IconButton size="small" onClick={() => copyExample(tok, c.comando)}>
                                                            <ContentCopyIcon fontSize="inherit" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                            ))}
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Tooltip title="Activar/Desactivar">
                                            <IconButton size="small" onClick={() => toggleEstado(tok)}>
                                                {tok.estado === 'activo' ? <ToggleOnIcon color="success" /> : <ToggleOffIcon color="disabled" />}
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Editar">
                                            <IconButton size="small" onClick={() => handleEdit(tok)}>
                                                <EditIcon />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Copiar token">
                                            <IconButton size="small" onClick={() => copyToken(tok)}>
                                                <ContentCopyIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Eliminar">
                                            <IconButton size="small" onClick={() => handleDelete(tok.id)}>
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {tokens.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={11}>
                                        <Typography variant="body2" color="text.secondary">No hay tokens aún.</Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
};

export default ApiPanel;

