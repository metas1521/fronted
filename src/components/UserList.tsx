import React, { useEffect, useState } from 'react';
import {
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, CircularProgress,
    IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Switch, FormControlLabel, MenuItem, Tooltip, Chip, Fade, Box
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import axios from 'axios';
import { buildApiUrl } from '../config/api';
import dayjs from 'dayjs';

interface Usuario {
    id?: number;
    nombre: string;
    username: string;
    fechaAlta?: string;
    fechaExpiracion?: string;
    creditos: number;
    montoPagado: number;
    activo: boolean;
    nivelAccesoId: number;
    nivelAcceso?: { nombre: string };
}

interface NivelAcceso {
    id: number;
    nombre: string;
}

const UserList: React.FC = () => {
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [niveles, setNiveles] = useState<NivelAcceso[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [openForm, setOpenForm] = useState(false);
    const [editUser, setEditUser] = useState<Usuario | null>(null);
    const [openDelete, setOpenDelete] = useState(false);
    const [userToDelete, setUserToDelete] = useState<Usuario | null>(null);
    const [search, setSearch] = useState('');
    const [nivelFilter, setNivelFilter] = useState('');
    const [activoFilter, setActivoFilter] = useState('');

    const fetchUsuarios = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(buildApiUrl('/api/usuarios'), {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsuarios(res.data);
        } catch (err: any) {
            setError('Error al cargar usuarios');
        } finally {
            setLoading(false);
        }
    };

    const fetchNiveles = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(buildApiUrl('/api/comandos/niveles'), {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNiveles(res.data);
        } catch { }
    };

    useEffect(() => {
        fetchUsuarios();
        fetchNiveles();
    }, []);

    const handleEdit = (user: Usuario) => {
        setEditUser(user);
        setOpenForm(true);
    };

    const handleDelete = (user: Usuario) => {
        setUserToDelete(user);
        setOpenDelete(true);
    };

    const handleFormClose = () => {
        setOpenForm(false);
        setEditUser(null);
    };

    const handleDeleteClose = () => {
        setOpenDelete(false);
        setUserToDelete(null);
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        try {
            if (editUser?.id) {
                await axios.put(buildApiUrl(`/api/usuarios/${editUser.id}`), editUser, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post(buildApiUrl('/api/usuarios'), editUser, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            fetchUsuarios();
            handleFormClose();
        } catch {
            setError('Error al guardar usuario');
        }
    };

    const handleDeleteConfirm = async () => {
        if (!userToDelete) return;
        const token = localStorage.getItem('token');
        try {
            await axios.delete(buildApiUrl(`/api/usuarios/${userToDelete.id}`), {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchUsuarios();
            handleDeleteClose();
        } catch {
            setError('Error al eliminar usuario');
        }
    };

    const filteredUsuarios = usuarios.filter(u =>
        (u.nombre.toLowerCase().includes(search.toLowerCase()) ||
            u.username.toLowerCase().includes(search.toLowerCase())) &&
        (nivelFilter ? String(u.nivelAccesoId) === nivelFilter : true) &&
        (activoFilter ? String(u.activo) === activoFilter : true)
    );

    if (loading) return <CircularProgress />;
    if (error) return <Typography color="error">{error}</Typography>;

    return (
        <>
            <Paper sx={{ p: 2, mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                <TextField size="small" label="Buscar usuario" placeholder="Nombre o usuario" value={search} onChange={e => setSearch(e.target.value)} sx={{ minWidth: 180 }} inputProps={{ style: { fontSize: 13 } }} />
                <TextField size="small" select label="Nivel" value={nivelFilter} onChange={e => setNivelFilter(e.target.value)} sx={{ minWidth: 120 }} inputProps={{ style: { fontSize: 13 } }}>
                    <MenuItem value="">Todos</MenuItem>
                    {niveles.map(n => <MenuItem key={n.id} value={n.id}>{n.nombre}</MenuItem>)}
                </TextField>
                <TextField size="small" select label="Activo" value={activoFilter} onChange={e => setActivoFilter(e.target.value)} sx={{ minWidth: 120 }} inputProps={{ style: { fontSize: 13 } }}>
                    <MenuItem value="">Todos</MenuItem>
                    <MenuItem value="true">Sí</MenuItem>
                    <MenuItem value="false">No</MenuItem>
                </TextField>
                <Button variant="contained" color="primary" startIcon={<AddIcon />} sx={{ ml: 'auto', fontSize: 14, bgcolor: '#1976D2', borderRadius: 3, textTransform: 'none', boxShadow: 1 }} onClick={() => { setEditUser({ nombre: '', username: '', creditos: 0, montoPagado: 0, activo: true, nivelAccesoId: niveles[0]?.id || 1 }); setOpenForm(true); }}>
                    Nuevo usuario
                </Button>
            </Paper>
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>ID</TableCell>
                            <TableCell>Nombre</TableCell>
                            <TableCell>Usuario</TableCell>
                            <TableCell>Nivel</TableCell>
                            <TableCell>Créditos</TableCell>
                            <TableCell>Monto Pagado</TableCell>
                            <TableCell>Fecha Alta</TableCell>
                            <TableCell>Fecha Expiración</TableCell>
                            <TableCell>Activo</TableCell>
                            <TableCell>Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredUsuarios.map(u => (
                            <TableRow key={u.id}>
                                <TableCell>{u.id}</TableCell>
                                <TableCell>{u.nombre}</TableCell>
                                <TableCell>{u.username}</TableCell>
                                <TableCell>{u.nivelAcceso?.nombre}</TableCell>
                                <TableCell>{u.creditos}</TableCell>
                                <TableCell>S/ {u.montoPagado}</TableCell>
                                <TableCell>{u.fechaAlta && u.fechaAlta.slice(0, 10)}
                                    {u.fechaAlta && dayjs().diff(dayjs(u.fechaAlta), 'hour') < 24 && (
                                        <Fade in={true} timeout={800}>
                                            <Chip
                                                label="Nuevo"
                                                size="small"
                                                sx={{
                                                    ml: 1,
                                                    bgcolor: '#E8F5E9',
                                                    color: '#388E3C',
                                                    fontWeight: 500,
                                                    borderRadius: '8px',
                                                    fontSize: '0.85rem',
                                                    boxShadow: '0 1px 4px 0 rgba(56,142,60,0.10)'
                                                }}
                                                variant="outlined"
                                            />
                                        </Fade>
                                    )}
                                </TableCell>
                                <TableCell>{u.fechaExpiracion ? u.fechaExpiracion.slice(0, 10) : '-'}</TableCell>
                                <TableCell>{u.activo ? 'Sí' : 'No'}</TableCell>
                                <TableCell>
                                    <Tooltip title="Editar"><IconButton onClick={() => handleEdit(u)}><EditIcon /></IconButton></Tooltip>
                                    <Tooltip title="Eliminar"><IconButton color="error" onClick={() => handleDelete(u)}><DeleteIcon /></IconButton></Tooltip>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Formulario modal para crear/editar usuario */}
            <Dialog open={openForm} onClose={handleFormClose} maxWidth="md" fullWidth fullScreen>
                <Box sx={{ display: 'flex', alignItems: 'center', p: 2, pb: 0 }}>
                    <IconButton onClick={handleFormClose} sx={{ mr: 1 }}><ArrowBackIcon /></IconButton>
                    <DialogTitle sx={{ flex: 1, p: 0 }}>{editUser?.id ? 'Editar usuario' : 'Nuevo usuario'}</DialogTitle>
                </Box>
                <form onSubmit={handleFormSubmit}>
                    <DialogContent>
                        <TextField label="Nombre" placeholder="Nombre completo" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} value={editUser?.nombre || ''} onChange={e => setEditUser({ ...editUser!, nombre: e.target.value })} fullWidth margin="normal" required />
                        <TextField label="Usuario" placeholder="Nombre de usuario" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} value={editUser?.username || ''} onChange={e => setEditUser({ ...editUser!, username: e.target.value })} fullWidth margin="normal" required />
                        <TextField label="Créditos" placeholder="0" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} type="number" value={editUser?.creditos || 0} onChange={e => setEditUser({ ...editUser!, creditos: Number(e.target.value) })} fullWidth margin="normal" />
                        <TextField label="Monto pagado" placeholder="0.00" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} type="number" value={editUser?.montoPagado || 0} onChange={e => setEditUser({ ...editUser!, montoPagado: Number(e.target.value) })} fullWidth margin="normal" />
                        <TextField label="Fecha expiración" type="date" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} value={editUser?.fechaExpiracion ? editUser.fechaExpiracion.slice(0, 10) : ''} onChange={e => setEditUser({ ...editUser!, fechaExpiracion: e.target.value })} fullWidth margin="normal" />
                        <TextField select label="Nivel de acceso" InputLabelProps={{ style: { fontSize: 14 } }} inputProps={{ style: { fontSize: 13 } }} value={editUser?.nivelAccesoId || ''} onChange={e => setEditUser({ ...editUser!, nivelAccesoId: Number(e.target.value) })} fullWidth margin="normal">
                            {niveles.map(n => <MenuItem key={n.id} value={n.id}>{n.nombre}</MenuItem>)}
                        </TextField>
                        <FormControlLabel control={<Switch checked={editUser?.activo ?? true} onChange={e => setEditUser({ ...editUser!, activo: e.target.checked })} />} label={<span style={{ fontSize: 14 }}>Activo</span>} sx={{ mt: 2 }} />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleFormClose} color="secondary">Cancelar</Button>
                        <Button type="submit" variant="contained" color="primary">Guardar</Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* Confirmación de eliminación */}
            <Dialog open={openDelete} onClose={handleDeleteClose}>
                <DialogTitle>¿Eliminar usuario?</DialogTitle>
                <DialogContent>
                    <Typography>¿Estás seguro de que deseas eliminar el usuario <b>{userToDelete?.nombre}</b>?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleDeleteClose}>Cancelar</Button>
                    <Button color="error" variant="contained" onClick={handleDeleteConfirm}>Eliminar</Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default UserList; 