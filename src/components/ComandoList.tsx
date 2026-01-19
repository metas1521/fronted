import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    CircularProgress,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    IconButton,
    Chip,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Alert,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Grid,
    Card,
    CardContent,
    CardActionArea
} from '@mui/material';
import {
    Add,
    Edit,
    Delete,
    ExpandMore,
    CheckCircle,
    Cancel,
    FiberManualRecord,
    ArrowBack
} from '@mui/icons-material';
import axios from 'axios';
import { buildApiUrl } from '../config/api';

interface Comando {
    id: number;
    nombre: string;
    // Canónico = comando original que se ejecuta (fallback al nombre).
    canonico?: string;
    // Aliases aceptados (abreviaturas).
    aliases?: string[];
    descripcion?: string;
    categoria?: string;
    activo: boolean;
    nivelMinimoId: number;
    nivelMinimo?: {
        id: number;
        nombre: string;
    };
}

interface NivelAcceso {
    id: number;
    nombre: string;
}

const ComandoList: React.FC = () => {
    const [comandos, setComandos] = useState<Comando[]>([]);
    const [niveles, setNiveles] = useState<NivelAcceso[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingComando, setEditingComando] = useState<Comando | null>(null);
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        categoria: 'General',
        activo: true,
        nivelMinimoId: 1,
        aliases: ''
    });

    // Categorías predefinidas - EXACTAMENTE como aparecen en los botones del bot
    // Orden: Mismo orden que en el bot (crear_keyboard_completo)
    const categorias = [
        'RENIEC',           // Botón: RENIEC [📄] - seccion_reniec
        'ACTAS',            // Botón: ACTAS [📄] - seccion_actas
        'CERTIFICADOS',     // Botón: CERTIFICADOS [📄] - seccion_certificados
        'SUNARP',           // Botón: SUNARP [🏠] - seccion_sunarp
        'MIGRATORIOS',      // Botón: MIGRATORIOS [🌎] - seccion_migratorios
        'DELITOS',          // Botón: DELITOS [👮] - seccion_delitos
        'TELEFONIA',        // Botón: TELEFONIA [📞] - seccion_telefonia
        'FAMILIARES',       // Botón: FAMILIARES [👥] - seccion_familiares
        'FINANCIERO',       // Botón: FINANCIERO [💰] - seccion_financiero
        'VEHICULOS',        // Botón: VEHICULOS [🚗] - seccion_vehiculos
        'EXTRAS',           // Botón: EXTRAS [+] - seccion_extras
        'EXTRAS V2',        // Botón: EXTRAS V2 [💼] - seccion_extras_v2
        'EXTRAS V3'         // Botón: EXTRAS V3 [📄💼] - seccion_extras_v3
    ];

    useEffect(() => {
        fetchComandos();
        fetchNiveles();
    }, []);

    const fetchComandos = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(buildApiUrl('/api/comandos'), {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComandos(res.data);
        } catch (err: any) {
            setError('Error al cargar comandos');
            console.error('Error:', err);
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
            if (res.data.length > 0) {
                setFormData(prev => ({ ...prev, nivelMinimoId: res.data[0].id }));
            }
        } catch (err) {
            console.error('Error cargando niveles:', err);
        }
    };

    const handleOpenDialog = (comando?: Comando) => {
        if (comando) {
            setEditingComando(comando);
            setFormData({
                nombre: comando.nombre,
                descripcion: comando.descripcion || '',
                // Asegurar que la categoría existe, si no usar la primera categoría válida
                categoria: comando.categoria && categorias.includes(comando.categoria) 
                    ? comando.categoria 
                    : categorias[0] || 'RENIEC',
                activo: comando.activo,
                nivelMinimoId: comando.nivelMinimoId,
                aliases: comando.aliases && comando.aliases.length > 0
                    ? comando.aliases.join(', ')
                    : ''
            });
        } else {
            setEditingComando(null);
            setFormData({
                nombre: '',
                descripcion: '',
                // Usar primera categoría válida por defecto (RENIEC)
                categoria: categorias[0] || 'RENIEC',
                activo: true,
                nivelMinimoId: niveles.length > 0 ? niveles[0].id : 1,
                aliases: ''
            });
        }
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setEditingComando(null);
    };

    const handleSubmit = async () => {
        try {
            const token = localStorage.getItem('token');
            const url = editingComando
                ? buildApiUrl(`/api/comandos/${editingComando.id}`)
                : buildApiUrl('/api/comandos');
            
            const method = editingComando ? 'put' : 'post';

            // Preparar aliases como array (split por coma)
            const aliasesList = (formData.aliases || '')
                .split(',')
                .map(a => a.trim())
                .filter(Boolean);

            await axios[method](url, { ...formData, aliases: aliasesList }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            handleCloseDialog();
            fetchComandos();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Error al guardar comando');
            console.error('Error:', err);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Estás seguro de eliminar este comando?')) return;
        
        try {
            const token = localStorage.getItem('token');
            await axios.delete(buildApiUrl(`/api/comandos/${id}`), {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchComandos();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Error al eliminar comando');
            console.error('Error:', err);
        }
    };

    const handleToggle = async (comando: Comando) => {
        try {
            const token = localStorage.getItem('token');
            await axios.patch(buildApiUrl(`/api/comandos/${comando.id}/toggle`), {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchComandos();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Error al cambiar estado del comando');
            console.error('Error:', err);
        }
    };

    // Agrupar comandos por categoría
    // IMPORTANTE: Normalizar categorías para agrupar correctamente (case-insensitive)
    // Crear un mapa de categorías normalizadas a categorías oficiales
    const categoriaMap = categorias.reduce((acc, cat) => {
        // Mapear tanto la versión normalizada como la original
        acc[cat.toUpperCase().trim()] = cat;
        acc[cat] = cat; // También mapear tal cual está definida
        return acc;
    }, {} as Record<string, string>);

    const comandosPorCategoria = comandos.reduce((acc, comando) => {
        // Normalizar la categoría del comando (mayúsculas y trim)
        const categoriaComando = (comando.categoria || '').trim();
        const categoriaNormalizada = categoriaComando.toUpperCase().trim();
        
        // Buscar la categoría oficial que coincida (case-insensitive)
        let categoriaOficial = categoriaMap[categoriaComando] || categoriaMap[categoriaNormalizada];
        
        // Si no encuentra coincidencia exacta, buscar en la lista de categorías
        if (!categoriaOficial) {
            categoriaOficial = categorias.find(cat => 
                cat.toUpperCase().trim() === categoriaNormalizada || 
                cat === categoriaComando ||
                cat === categoriaNormalizada
            );
        }
        
        // Si aún no encuentra, intentar mapeo manual de categorías antiguas
        if (!categoriaOficial) {
            const mapeoCategorias: Record<string, string> = {
                'VEHICULARES': 'VEHICULOS',
                'VEHICULOS': 'VEHICULOS',
                'SUNARP': 'SUNARP',
                'TELEFONICOS': 'TELEFONIA',
                'TELEFONIA': 'TELEFONIA',
                'ANTECEDENTES': 'DELITOS',
                'DELITOS': 'DELITOS',
                'FINANCIEROS': 'FINANCIERO',
                'FINANCIERO': 'FINANCIERO',
                'INFORMACION': 'EXTRAS V2',
                'INFORMACIÓN': 'EXTRAS V2',
                'ESPECIALES': 'EXTRAS',
                'EXTRAS': 'EXTRAS',
                'INTERNACIONALES': 'MIGRATORIOS',
                'MIGRATORIOS': 'MIGRATORIOS',
                'SISTEMA': 'EXTRAS V3',
                'RENIEC': 'RENIEC',
                'ACTAS': 'ACTAS',
                'CERTIFICADOS': 'CERTIFICADOS',
                'FAMILIARES': 'FAMILIARES'
            };
            
            categoriaOficial = mapeoCategorias[categoriaNormalizada] || categorias[0] || 'RENIEC';
        }
        
        if (!acc[categoriaOficial]) {
            acc[categoriaOficial] = [];
        }
        acc[categoriaOficial].push(comando);
        return acc;
    }, {} as Record<string, Comando[]>);
    
    // Mostrar TODAS las 13 categorías siempre, en el orden definido
    // Incluso si no tienen comandos, se mostrarán vacías
    const categoriasOrdenadas = categorias; // Mostrar todas las categorías siempre

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Alert severity="error" sx={{ mb: 2 }}>
                {error}
            </Alert>
        );
    }

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6">Gestión de Comandos</Typography>
                <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => handleOpenDialog()}
                >
                    Agregar Comando
                </Button>
            </Box>

            {/* Mostrar TODAS las 13 categorías siempre */}
            {categoriasOrdenadas.map((categoria, index) => {
                const comandosCat = comandosPorCategoria[categoria] || [];
                    const tieneComandos = comandosCat.length > 0;
                    
                    return (
                        <Box key={categoria} sx={{ mb: 3 }}>
                            <Accordion defaultExpanded={tieneComandos} sx={{ 
                                boxShadow: 2,
                                '&:before': { display: 'none' },
                                border: '1px solid',
                                borderColor: tieneComandos ? 'divider' : 'warning.main',
                                borderRadius: 2,
                                opacity: tieneComandos ? 1 : 0.8
                            }}>
                                <AccordionSummary 
                                    expandIcon={<ExpandMore />}
                                    sx={{
                                        bgcolor: tieneComandos ? 'primary.main' : 'warning.main',
                                        color: 'primary.contrastText',
                                        borderRadius: '8px 8px 0 0',
                                        '&:hover': {
                                            bgcolor: tieneComandos ? 'primary.dark' : 'warning.dark'
                                        }
                                    }}
                                >
                                    <Box display="flex" alignItems="center" width="100%">
                                        <Typography variant="h6" sx={{ 
                                            flexGrow: 1,
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.5px'
                                        }}>
                                            {categoria}
                                        </Typography>
                                        <Chip
                                            label={tieneComandos 
                                                ? `${comandosCat.length} comando${comandosCat.length !== 1 ? 's' : ''}`
                                                : 'Sin comandos'
                                            }
                                            size="small"
                                            sx={{ 
                                                mr: 2,
                                                bgcolor: 'rgba(255,255,255,0.2)',
                                                color: 'white',
                                                fontWeight: 600
                                            }}
                                        />
                                    </Box>
                                </AccordionSummary>
                                <AccordionDetails sx={{ p: tieneComandos ? 0 : 3 }}>
                                    {tieneComandos ? (
                                        <TableContainer>
                                            <Table size="small">
                                                <TableHead>
                                                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                                                        <TableCell sx={{ fontWeight: 600 }}>Estado</TableCell>
                                                        <TableCell sx={{ fontWeight: 600 }}>Nombre</TableCell>
                                                        <TableCell sx={{ fontWeight: 600 }}>Alias</TableCell>
                                                        <TableCell sx={{ fontWeight: 600 }}>Descripción</TableCell>
                                                        <TableCell sx={{ fontWeight: 600 }}>Nivel Mínimo</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 600 }}>Acciones</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {comandosCat
                                                        .sort((a, b) => a.nombre.localeCompare(b.nombre))
                                                        .map((comando) => (
                                                        <TableRow 
                                                            key={comando.id}
                                                            sx={{
                                                                '&:hover': {
                                                                    bgcolor: 'action.hover'
                                                                }
                                                            }}
                                                        >
                                                            <TableCell>
                                                                <Box display="flex" alignItems="center">
                                                                    {comando.activo ? (
                                                                        <Box display="flex" alignItems="center">
                                                                            <FiberManualRecord 
                                                                                sx={{ 
                                                                                    color: 'success.main', 
                                                                                    fontSize: '16px',
                                                                                    mr: 0.5
                                                                                }} 
                                                                            />
                                                                            <Typography variant="caption" color="success.main" sx={{ fontWeight: 600 }}>
                                                                                Activo
                                                                            </Typography>
                                                                        </Box>
                                                                    ) : (
                                                                        <Box display="flex" alignItems="center">
                                                                            <FiberManualRecord 
                                                                                sx={{ 
                                                                                    color: 'error.main', 
                                                                                    fontSize: '16px',
                                                                                    mr: 0.5
                                                                                }} 
                                                                            />
                                                                            <Typography variant="caption" color="error.main" sx={{ fontWeight: 600 }}>
                                                                                Desactivado
                                                                            </Typography>
                                                                        </Box>
                                                                    )}
                                                                </Box>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Typography variant="body2" fontWeight="bold" sx={{ fontFamily: 'monospace' }}>
                                                                    {comando.nombre}
                                                                </Typography>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Typography variant="body2" color="text.secondary">
                                                                    {comando.aliases && comando.aliases.length > 0
                                                                        ? comando.aliases.join(', ')
                                                                        : comando.nombre}
                                                                </Typography>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Typography variant="body2" color="text.secondary">
                                                                    {comando.descripcion || '-'}
                                                                </Typography>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Chip
                                                                    label={comando.nivelMinimo?.nombre || 'N/A'}
                                                                    size="small"
                                                                    color="primary"
                                                                    variant="outlined"
                                                                />
                                                            </TableCell>
                                                            <TableCell align="right">
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={() => handleToggle(comando)}
                                                                    title={comando.activo ? 'Desactivar' : 'Activar'}
                                                                    color={comando.activo ? 'warning' : 'success'}
                                                                >
                                                                    {comando.activo ? (
                                                                        <Cancel />
                                                                    ) : (
                                                                        <CheckCircle />
                                                                    )}
                                                                </IconButton>
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={() => handleOpenDialog(comando)}
                                                                    title="Editar"
                                                                    color="primary"
                                                                >
                                                                    <Edit />
                                                                </IconButton>
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={() => handleDelete(comando.id)}
                                                                    title="Eliminar"
                                                                    color="error"
                                                                >
                                                                    <Delete />
                                                                </IconButton>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    ) : (
                                        <Box sx={{ textAlign: 'center', py: 2 }}>
                                            <Alert severity="info" sx={{ mb: 2 }}>
                                                Esta categoría aún no tiene comandos registrados.
                                            </Alert>
                                            <Button
                                                variant="contained"
                                                startIcon={<Add />}
                                                onClick={() => {
                                                    setFormData(prev => ({ ...prev, categoria }));
                                                    setDialogOpen(true);
                                                }}
                                                size="small"
                                            >
                                                Agregar Comando a {categoria}
                                            </Button>
                                        </Box>
                                    )}
                                </AccordionDetails>
                            </Accordion>
                        </Box>
                    );
                })}

            {/* Dialog para crear/editar comando */}
            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {editingComando ? 'Editar Comando' : 'Nuevo Comando'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
                        <TextField
                            label="Nombre del Comando"
                            value={formData.nombre}
                            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                            placeholder="/dni"
                            required
                            fullWidth
                        />
                        <TextField
                            label="Descripción"
                            value={formData.descripcion}
                            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                            placeholder="Consulta de DNI en RENIEC"
                            multiline
                            rows={2}
                            fullWidth
                        />
                        <FormControl fullWidth>
                            <InputLabel>Categoría</InputLabel>
                            <Select
                                value={formData.categoria}
                                onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                                label="Categoría"
                            >
                                {categorias.map((cat) => (
                                    <MenuItem key={cat} value={cat}>
                                        {cat}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <FormControl fullWidth>
                            <InputLabel>Nivel Mínimo</InputLabel>
                            <Select
                                value={formData.nivelMinimoId}
                                onChange={(e) => setFormData({ ...formData, nivelMinimoId: Number(e.target.value) })}
                                label="Nivel Mínimo"
                            >
                                {niveles.map((nivel) => (
                                    <MenuItem key={nivel.id} value={nivel.id}>
                                        {nivel.nombre}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <FormControl fullWidth>
                            <InputLabel>Estado</InputLabel>
                            <Select
                                value={formData.activo ? 'activo' : 'inactivo'}
                                onChange={(e) => setFormData({ ...formData, activo: e.target.value === 'activo' })}
                                label="Estado"
                            >
                                <MenuItem value="activo">Activo</MenuItem>
                                <MenuItem value="inactivo">Inactivo</MenuItem>
                            </Select>
                        </FormControl>
                        <TextField
                            label="Alias (separados por coma)"
                            value={formData.aliases}
                            onChange={(e) => setFormData({ ...formData, aliases: e.target.value })}
                            placeholder="/dnit, /dnir"
                            fullWidth
                            helperText="Si lo dejas vacío, el alias por defecto será el mismo comando."
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancelar</Button>
                    <Button onClick={handleSubmit} variant="contained">
                        {editingComando ? 'Actualizar' : 'Crear'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ComandoList;
