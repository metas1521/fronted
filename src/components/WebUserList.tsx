

import React, { useState, useEffect } from 'react';
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableContainer, 
    TableHead, 
    TableRow, 
    Paper, 
    Button, 
    Dialog, 
    DialogTitle, 
    DialogContent, 
    DialogActions, 
    TextField, 
    IconButton, 
    Chip,
    Alert,
    Snackbar,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Box,
    Typography,
    Tooltip,
    Menu,
    ListItemIcon,
    ListItemText,
    Divider,
    Switch,
    FormControlLabel,
    Grid,
    Card,
    CardContent,
    LinearProgress,
    Badge
} from '@mui/material';
import { 
    Add as AddIcon, 
    Edit as EditIcon, 
    Delete as DeleteIcon,
    AddCircle as AddCircleIcon,
    RemoveCircle as RemoveCircleIcon,
    PowerSettingsNew as PowerIcon,
    Block as BlockIcon,
    Visibility as VisibilityIcon,
    MoreVert as MoreVertIcon,
    Category as PlanIcon,
    CreditScore as CreditScoreIcon,
    Refresh as RefreshIcon,
    History as HistoryIcon,
    Notifications as NotificationsIcon,
    Email as EmailIcon,
    LockReset as LockResetIcon,
    Download as DownloadIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    Warning as WarningIcon,
    Info as InfoIcon,
    Telegram as TelegramIcon
} from '@mui/icons-material';
import { buildApiUrl } from '../config/api';

interface WebUser {
    id: number;
    username: string;
    email: string;
    creditos_disponibles: number;
    bot_activado: boolean;
    estado: string;
    fecha_registro: string;
    ultimo_acceso: string | null;
    sesiones_activas: number;
    plan_tipo: string;
    tipo_activacion?: string;
    consultas_usadas?: number;
}

interface WebUserStats {
    totalUsers: number;
    activeUsers: number;
    botActivatedUsers: number;
    totalCredits: number;
}

const WebUserList: React.FC = () => {
    const [users, setUsers] = useState<WebUser[]>([]);
    const [stats, setStats] = useState<WebUserStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingUser, setEditingUser] = useState<WebUser | null>(null);
    const [openCreditsDialog, setOpenCreditsDialog] = useState(false);
    const [selectedUser, setSelectedUser] = useState<WebUser | null>(null);
    const [creditsAmount, setCreditsAmount] = useState('');
    const [creditsAction, setCreditsAction] = useState<'add' | 'remove'>('add');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

    // Nuevos estados para funcionalidades avanzadas
    const [viewUserDialog, setViewUserDialog] = useState(false);
    const [planChangeDialog, setPlanChangeDialog] = useState(false);
    const [notificationDialog, setNotificationDialog] = useState(false);
    const [passwordResetDialog, setPasswordResetDialog] = useState(false);
    const [exportDialog, setExportDialog] = useState(false);
    const [creditsPurchaseDialog, setCreditsPurchaseDialog] = useState(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

    // Formulario
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        plan_tipo: 'basico',
        creditos_disponibles: 0
    });

    // Nuevos formularios
    const [planChangeData, setPlanChangeData] = useState({
        plan_tipo: '',
        creditos_disponibles: 0
    });
    const [notificationData, setNotificationData] = useState({
        titulo: '',
        mensaje: ''
    });
    const [passwordResetData, setPasswordResetData] = useState({
        nueva_password: '',
        confirmar_password: ''
    });
    
    // Datos para compra de créditos
    const [creditsPurchaseData, setCreditsPurchaseData] = useState({
        selectedPackage: '',
        amount: 0,
        mistralCoins: 0,
        consultas: 0
    });

    useEffect(() => {
        fetchUsers();
        fetchStats();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await fetch(buildApiUrl('/api/usuarios-web'));
            if (response.ok) {
                const data = await response.json();
                setUsers(data);
            }
        } catch (error) {
            console.error('Error al obtener usuarios web:', error);
            showSnackbar('Error al obtener usuarios web', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await fetch(buildApiUrl('/api/usuarios-web/stats'));
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            }
        } catch (error) {
            console.error('Error al obtener estadísticas:', error);
        }
    };

    // Funciones de acciones
    const handleViewUser = (user: WebUser) => {
        setSelectedUser(user);
        setViewUserDialog(true);
    };

    const handleEditUser = (user: WebUser) => {
        setEditingUser(user);
        setFormData({
            username: user.username,
            email: user.email,
            password: '',
            plan_tipo: user.plan_tipo,
            creditos_disponibles: user.creditos_disponibles
        });
        setOpenDialog(true);
    };

    const handleDeleteUser = async (user: WebUser) => {
        if (window.confirm(`¿Estás seguro de eliminar al usuario ${user.username}?`)) {
            try {
                const response = await fetch(buildApiUrl(`/api/usuarios-web/${user.id}`), {
                    method: 'DELETE'
                });
                if (response.ok) {
                    showSnackbar('Usuario eliminado exitosamente', 'success');
                    fetchUsers();
                }
            } catch (error) {
                showSnackbar('Error al eliminar usuario', 'error');
            }
        }
    };

    const handleToggleStatus = async (user: WebUser) => {
        const newStatus = user.estado === 'activo' ? 'inactivo' : 'activo';
        try {
            const response = await fetch(buildApiUrl(`/api/usuarios-web/${user.id}`), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ estado: newStatus })
            });
            if (response.ok) {
                showSnackbar(`Usuario ${newStatus === 'activo' ? 'activado' : 'desactivado'} exitosamente`, 'success');
                fetchUsers();
            }
        } catch (error) {
            showSnackbar('Error al cambiar estado del usuario', 'error');
        }
    };

    const handleToggleBot = async (user: WebUser) => {
        try {
            const response = await fetch(buildApiUrl(`/api/usuarios-web/${user.id}`), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bot_activado: !user.bot_activado })
            });
            if (response.ok) {
                showSnackbar(`Bot ${user.bot_activado ? 'desactivado' : 'activado'} exitosamente`, 'success');
                fetchUsers();
            }
        } catch (error) {
            showSnackbar('Error al cambiar estado del bot', 'error');
        }
    };

    const handleChangePlan = (user: WebUser) => {
        setSelectedUser(user);
        setPlanChangeData({
            plan_tipo: user.plan_tipo,
            creditos_disponibles: user.creditos_disponibles
        });
        setPlanChangeDialog(true);
    };

    const handleCreditsAction = (user: WebUser, action: 'add' | 'remove') => {
        setSelectedUser(user);
        setCreditsAction(action);
        setCreditsAmount('');
        setOpenCreditsDialog(true);
    };

    const handleCreditsPurchase = (user: WebUser) => {
        setSelectedUser(user);
        setCreditsPurchaseData({
            selectedPackage: '',
            amount: 0,
            mistralCoins: 0,
            consultas: 0
        });
        setCreditsPurchaseDialog(true);
    };

    const handleNotification = (user: WebUser) => {
        setSelectedUser(user);
        setNotificationData({ titulo: '', mensaje: '' });
        setNotificationDialog(true);
    };

    const handlePasswordReset = (user: WebUser) => {
        setSelectedUser(user);
        setPasswordResetData({ nueva_password: '', confirmar_password: '' });
        setPasswordResetDialog(true);
    };

    const handleExportUser = (user: WebUser) => {
        setSelectedUser(user);
        setExportDialog(true);
    };

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, userId: number) => {
        setAnchorEl(event.currentTarget);
        setSelectedUserId(userId);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedUserId(null);
    };

    const getStatusColor = (estado: string) => {
        switch (estado) {
            case 'activo': return 'success';
            case 'inactivo': return 'error';
            case 'suspendido': return 'warning';
            default: return 'default';
        }
    };

    const getPlanColor = (plan: string) => {
        switch (plan.toLowerCase()) {
            case 'hacker': return 'error';
            case 'doxer': return 'warning';
            case 'vip': return 'info';
            case 'basico': return 'success';
            default: return 'default';
        }
    };

    const getPlanCredits = (plan: string) => {
        switch (plan.toLowerCase()) {
            case 'hacker': return 999999;
            case 'doxer': return 30;
            case 'vip': return 20;
            case 'basico': return 10;
            default: return 0;
        }
    };

    const showSnackbar = (message: string, severity: 'success' | 'error') => {
        setSnackbar({ open: true, message, severity });
    };

    const resetForm = () => {
        setFormData({
            username: '',
            email: '',
            password: '',
            plan_tipo: 'basico',
            creditos_disponibles: 0
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const url = editingUser 
                ? buildApiUrl(`/api/usuarios-web/${editingUser.id}`)
                : buildApiUrl('/api/usuarios-web');
            
            const method = editingUser ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                showSnackbar(
                    editingUser ? 'Usuario actualizado exitosamente' : 'Usuario creado exitosamente', 
                    'success'
                );
                setOpenDialog(false);
                resetForm();
                fetchUsers();
            }
        } catch (error) {
            showSnackbar('Error al guardar usuario', 'error');
        }
    };

    if (loading) {
        return <div>Cargando usuarios web...</div>;
    }

    return (
        <div>
            {/* Estadísticas */}
            {stats && (
                <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <Paper sx={{ p: 2, minWidth: 150 }}>
                        <Typography variant="h6" color="primary">Total Usuarios</Typography>
                        <Typography variant="h4">{stats.totalUsers}</Typography>
                    </Paper>
                    <Paper sx={{ p: 2, minWidth: 150 }}>
                        <Typography variant="h6" color="success.main">Usuarios Activos</Typography>
                        <Typography variant="h4">{stats.activeUsers}</Typography>
                    </Paper>
                    <Paper sx={{ p: 2, minWidth: 150 }}>
                        <Typography variant="h6" color="info.main">Bot Activado</Typography>
                        <Typography variant="h4">{stats.botActivatedUsers}</Typography>
                    </Paper>
                    <Paper sx={{ p: 2, minWidth: 150 }}>
                        <Typography variant="h6" color="warning.main">Total Créditos</Typography>
                        <Typography variant="h4">{stats.totalCredits}</Typography>
                    </Paper>
                </Box>
            )}

            {/* Botón para crear usuario */}
            <Box sx={{ mb: 2 }}>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => {
                        resetForm();
                        setOpenDialog(true);
                    }}
                >
                    Crear Usuario Web
                </Button>
            </Box>

            {/* Tabla de usuarios */}
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Usuario</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Plan</TableCell>
                            <TableCell>Créditos</TableCell>
                            <TableCell>Estado</TableCell>
                            <TableCell>Bot</TableCell>
                            <TableCell>Último Acceso</TableCell>
                            <TableCell align="center">Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {users.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell>
                                    <Box>
                                        <Typography variant="subtitle2" fontWeight="bold">
                                            {user.username}
                                        </Typography>
                                        <Typography variant="caption" color="textSecondary">
                                            ID: {user.id}
                                        </Typography>
                                    </Box>
                                </TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>
                                    <Chip 
                                        label={user.plan_tipo.toUpperCase()} 
                                        color={getPlanColor(user.plan_tipo) as any}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    <Box>
                                        <Typography variant="body2">
                                            {user.creditos_disponibles} / {getPlanCredits(user.plan_tipo)}
                                        </Typography>
                                        <LinearProgress 
                                            variant="determinate" 
                                            value={(user.creditos_disponibles / getPlanCredits(user.plan_tipo)) * 100}
                                            sx={{ mt: 0.5 }}
                                        />
                                    </Box>
                                </TableCell>
                                <TableCell>
                                    <Chip 
                                        label={user.estado} 
                                        color={getStatusColor(user.estado) as any}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    <Chip 
                                        label={user.bot_activado ? 'Activado' : 'Desactivado'} 
                                        color={user.bot_activado ? 'success' : 'default'}
                                        size="small"
                                        icon={user.bot_activado ? <TelegramIcon /> : <BlockIcon />}
                                    />
                                </TableCell>
                                <TableCell>
                                    {user.ultimo_acceso ? new Date(user.ultimo_acceso).toLocaleDateString() : 'Nunca'}
                                </TableCell>
                                <TableCell align="center">
                                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                                        {/* Botones principales */}
                                        <Tooltip title="Ver Usuario">
                                            <IconButton 
                                                color="info" 
                                                size="small"
                                                onClick={() => handleViewUser(user)}
                                            >
                                                <VisibilityIcon />
                                            </IconButton>
                                        </Tooltip>
                                        
                                        <Tooltip title="Editar Usuario">
                                            <IconButton 
                                                color="primary" 
                                                size="small"
                                                onClick={() => handleEditUser(user)}
                                            >
                                                <EditIcon />
                                            </IconButton>
                                        </Tooltip>

                                        <Tooltip title="Cambiar Plan">
                                            <IconButton 
                                                color="secondary" 
                                                size="small"
                                                onClick={() => handleChangePlan(user)}
                                            >
                                                <PlanIcon />
                                            </IconButton>
                                        </Tooltip>

                                        <Tooltip title="Comprar Créditos">
                                            <IconButton 
                                                color="success" 
                                                size="small"
                                                onClick={() => handleCreditsPurchase(user)}
                                            >
                                                <AddCircleIcon />
                                            </IconButton>
                                        </Tooltip>

                                        <Tooltip title="Gestionar Créditos">
                                            <IconButton 
                                                color="warning" 
                                                size="small"
                                                onClick={() => handleCreditsAction(user, 'add')}
                                            >
                                                <CreditScoreIcon />
                                            </IconButton>
                                        </Tooltip>

                                        {/* Menú desplegable para más acciones */}
                                        <IconButton
                                            size="small"
                                            onClick={(e) => handleMenuOpen(e, user.id)}
                                        >
                                            <MoreVertIcon />
                                        </IconButton>
                                    </Box>

                                    {/* Menú desplegable */}
                                    <Menu
                                        anchorEl={anchorEl}
                                        open={Boolean(anchorEl) && selectedUserId === user.id}
                                        onClose={handleMenuClose}
                                    >
                                        <MenuItem onClick={() => { handleToggleStatus(user); handleMenuClose(); }}>
                                            <ListItemIcon>
                                                {user.estado === 'activo' ? <BlockIcon color="error" /> : <CheckCircleIcon color="success" />}
                                            </ListItemIcon>
                                            <ListItemText>
                                                {user.estado === 'activo' ? 'Desactivar' : 'Activar'}
                                            </ListItemText>
                                        </MenuItem>

                                        <MenuItem onClick={() => { handleToggleBot(user); handleMenuClose(); }}>
                                            <ListItemIcon>
                                                {user.bot_activado ? <BlockIcon color="error" /> : <TelegramIcon color="success" />}
                                            </ListItemIcon>
                                            <ListItemText>
                                                {user.bot_activado ? 'Desactivar Bot' : 'Activar Bot'}
                                            </ListItemText>
                                        </MenuItem>

                                        <Divider />

                                        <MenuItem onClick={() => { handleNotification(user); handleMenuClose(); }}>
                                            <ListItemIcon>
                                                <NotificationsIcon color="info" />
                                            </ListItemIcon>
                                            <ListItemText>Enviar Notificación</ListItemText>
                                        </MenuItem>

                                        <MenuItem onClick={() => { handlePasswordReset(user); handleMenuClose(); }}>
                                            <ListItemIcon>
                                                <LockResetIcon color="warning" />
                                            </ListItemIcon>
                                            <ListItemText>Resetear Password</ListItemText>
                                        </MenuItem>

                                        <MenuItem onClick={() => { handleExportUser(user); handleMenuClose(); }}>
                                            <ListItemIcon>
                                                <DownloadIcon color="info" />
                                            </ListItemIcon>
                                            <ListItemText>Exportar Datos</ListItemText>
                                        </MenuItem>

                                        <Divider />

                                        <MenuItem onClick={() => { handleDeleteUser(user); handleMenuClose(); }}>
                                            <ListItemIcon>
                                                <DeleteIcon color="error" />
                                            </ListItemIcon>
                                            <ListItemText>Eliminar Usuario</ListItemText>
                                        </MenuItem>
                                    </Menu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Diálogo para ver usuario */}
            <Dialog open={viewUserDialog} onClose={() => setViewUserDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>
                    <Box display="flex" alignItems="center" gap={1}>
                        <InfoIcon color="primary" />
                        Información del Usuario
                    </Box>
                </DialogTitle>
                <DialogContent>
                    {selectedUser && (
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12} md={6}>
                                <Card>
                                    <CardContent>
                                        <Typography variant="h6" gutterBottom>Información Básica</Typography>
                                        <Typography><strong>ID:</strong> {selectedUser.id}</Typography>
                                        <Typography><strong>Username:</strong> {selectedUser.username}</Typography>
                                        <Typography><strong>Email:</strong> {selectedUser.email}</Typography>
                                        <Typography><strong>Fecha Registro:</strong> {new Date(selectedUser.fecha_registro).toLocaleDateString()}</Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Card>
                                    <CardContent>
                                        <Typography variant="h6" gutterBottom>Estado y Plan</Typography>
                                        <Typography><strong>Plan:</strong> {selectedUser.plan_tipo.toUpperCase()}</Typography>
                                        <Typography><strong>Estado:</strong> {selectedUser.estado}</Typography>
                                        <Typography><strong>Bot Activado:</strong> {selectedUser.bot_activado ? 'Sí' : 'No'}</Typography>
                                        <Typography><strong>Sesiones Activas:</strong> {selectedUser.sesiones_activas}</Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12}>
                                <Card>
                                    <CardContent>
                                        <Typography variant="h6" gutterBottom>Créditos y Uso</Typography>
                                        <Typography><strong>Créditos Disponibles:</strong> {selectedUser.creditos_disponibles}</Typography>
                                        <Typography><strong>Límite del Plan:</strong> {getPlanCredits(selectedUser.plan_tipo)}</Typography>
                                        <Typography><strong>Consultas Usadas:</strong> {selectedUser.consultas_usadas || 0}</Typography>
                                        <Typography><strong>Último Acceso:</strong> {selectedUser.ultimo_acceso ? new Date(selectedUser.ultimo_acceso).toLocaleString() : 'Nunca'}</Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setViewUserDialog(false)}>Cerrar</Button>
                </DialogActions>
            </Dialog>

            {/* Diálogo para cambiar plan */}
            <Dialog open={planChangeDialog} onClose={() => setPlanChangeDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    <Box display="flex" alignItems="center" gap={1}>
                        <PlanIcon color="secondary" />
                        Cambiar Plan de Usuario
                    </Box>
                </DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Nuevo Plan</InputLabel>
                                <Select
                                    value={planChangeData.plan_tipo}
                                    onChange={(e) => setPlanChangeData({...planChangeData, plan_tipo: e.target.value})}
                                    label="Nuevo Plan"
                                >
                                    <MenuItem value="basico">BÁSICO - S/. 25.00 (10 comandos/mes)</MenuItem>
                                    <MenuItem value="vip">VIP - S/. 50.00 (20 comandos/mes)</MenuItem>
                                    <MenuItem value="doxer">DOXER - S/. 75.00 (30 comandos/mes)</MenuItem>
                                    <MenuItem value="hacker">HACKER - S/. 100.00 (Sin límite)</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12}>
                            <Alert severity="info">
                                Al cambiar el plan, se asignarán automáticamente los créditos correspondientes y se reseteará el contador de consultas.
                            </Alert>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setPlanChangeDialog(false)}>Cancelar</Button>
                    <Button 
                        variant="contained" 
                        color="secondary"
                        onClick={async () => {
                            try {
                                const response = await fetch(buildApiUrl(`/api/usuarios-web/${selectedUser?.id}`), {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ plan_tipo: planChangeData.plan_tipo })
                                });
                                if (response.ok) {
                                    showSnackbar('Plan cambiado exitosamente', 'success');
                                    setPlanChangeDialog(false);
                                    fetchUsers();
                                }
                            } catch (error) {
                                showSnackbar('Error al cambiar plan', 'error');
                            }
                        }}
                    >
                        Cambiar Plan
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Diálogo para gestionar créditos */}
            <Dialog open={openCreditsDialog} onClose={() => setOpenCreditsDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    <Box display="flex" alignItems="center" gap={1}>
                        <CreditScoreIcon color="warning" />
                        Gestionar Créditos
                    </Box>
                </DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Acción</InputLabel>
                                <Select
                                    value={creditsAction}
                                    onChange={(e) => setCreditsAction(e.target.value as 'add' | 'remove')}
                                    label="Acción"
                                >
                                    <MenuItem value="add">Agregar Créditos</MenuItem>
                                    <MenuItem value="remove">Quitar Créditos</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Cantidad de Créditos"
                                type="number"
                                value={creditsAmount}
                                onChange={(e) => setCreditsAmount(e.target.value)}
                                placeholder={creditsAction === 'add' ? 'Ej: 50' : 'Ej: 10'}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Alert severity="info">
                                {creditsAction === 'add' 
                                    ? 'Los créditos se sumarán al saldo actual del usuario.'
                                    : 'Los créditos se restarán del saldo actual del usuario.'
                                }
                            </Alert>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenCreditsDialog(false)}>Cancelar</Button>
                    <Button 
                        variant="contained" 
                        color="warning"
                        onClick={async () => {
                            try {
                                const currentCredits = selectedUser?.creditos_disponibles || 0;
                                const amount = parseInt(creditsAmount);
                                const newCredits = creditsAction === 'add' ? currentCredits + amount : currentCredits - amount;
                                
                                const response = await fetch(buildApiUrl(`/api/usuarios-web/${selectedUser?.id}`), {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ creditos_disponibles: newCredits })
                                });
                                if (response.ok) {
                                    showSnackbar(`Créditos ${creditsAction === 'add' ? 'agregados' : 'quitados'} exitosamente`, 'success');
                                    setOpenCreditsDialog(false);
                                    fetchUsers();
                                }
                            } catch (error) {
                                showSnackbar('Error al gestionar créditos', 'error');
                            }
                        }}
                    >
                        {creditsAction === 'add' ? 'Agregar' : 'Quitar'} Créditos
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Diálogo para enviar notificación */}
            <Dialog open={notificationDialog} onClose={() => setNotificationDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    <Box display="flex" alignItems="center" gap={1}>
                        <NotificationsIcon color="info" />
                        Enviar Notificación
                    </Box>
                </DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Título de la Notificación"
                                value={notificationData.titulo}
                                onChange={(e) => setNotificationData({...notificationData, titulo: e.target.value})}
                                placeholder="Ej: Plan Activado"
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Mensaje"
                                multiline
                                rows={4}
                                value={notificationData.mensaje}
                                onChange={(e) => setNotificationData({...notificationData, mensaje: e.target.value})}
                                placeholder="Escribe tu mensaje aquí..."
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Alert severity="info">
                                La notificación se enviará al usuario {selectedUser?.username} a través de la aplicación.
                            </Alert>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setNotificationDialog(false)}>Cancelar</Button>
                    <Button 
                        variant="contained" 
                        color="info"
                        onClick={async () => {
                            try {
                                // Aquí iría la lógica para enviar la notificación
                                showSnackbar('Notificación enviada exitosamente', 'success');
                                setNotificationDialog(false);
                            } catch (error) {
                                showSnackbar('Error al enviar notificación', 'error');
                            }
                        }}
                    >
                        Enviar Notificación
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Diálogo para resetear password */}
            <Dialog open={passwordResetDialog} onClose={() => setPasswordResetDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    <Box display="flex" alignItems="center" gap={1}>
                        <LockResetIcon color="warning" />
                        Resetear Password
                    </Box>
                </DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Nueva Password"
                                type="password"
                                value={passwordResetData.nueva_password}
                                onChange={(e) => setPasswordResetData({...passwordResetData, nueva_password: e.target.value})}
                                placeholder="Ingresa la nueva contraseña"
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Confirmar Password"
                                type="password"
                                value={passwordResetData.confirmar_password}
                                onChange={(e) => setPasswordResetData({...passwordResetData, confirmar_password: e.target.value})}
                                placeholder="Confirma la nueva contraseña"
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Alert severity="warning">
                                Esta acción cambiará la contraseña del usuario {selectedUser?.username}. Asegúrate de que el usuario reciba la nueva contraseña de forma segura.
                            </Alert>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setPasswordResetDialog(false)}>Cancelar</Button>
                    <Button 
                        variant="contained" 
                        color="warning"
                        onClick={async () => {
                            try {
                                if (passwordResetData.nueva_password !== passwordResetData.confirmar_password) {
                                    showSnackbar('Las contraseñas no coinciden', 'error');
                                    return;
                                }
                                
                                const response = await fetch(buildApiUrl(`/api/usuarios-web/${selectedUser?.id}`), {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ password: passwordResetData.nueva_password })
                                });
                                if (response.ok) {
                                    showSnackbar('Password reseteado exitosamente', 'success');
                                    setPasswordResetDialog(false);
                                }
                            } catch (error) {
                                showSnackbar('Error al resetear password', 'error');
                            }
                        }}
                    >
                        Resetear Password
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Diálogo para compra de créditos */}
            <Dialog open={creditsPurchaseDialog} onClose={() => setCreditsPurchaseDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>
                    <Box display="flex" alignItems="center" gap={1}>
                        <AddCircleIcon color="success" />
                        Comprar Créditos - Mistral Coins
                    </Box>
                </DialogTitle>
                <DialogContent>
                    <Grid container spacing={3} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <Typography variant="h6" gutterBottom>
                                Selecciona un paquete
                            </Typography>
                        </Grid>
                        
                        {/* Paquete S/. 20.00 */}
                        <Grid item xs={12} md={6}>
                            <Card 
                                sx={{ 
                                    cursor: 'pointer',
                                    border: creditsPurchaseData.selectedPackage === '20' ? '2px solid #4caf50' : '1px solid #e0e0e0',
                                    backgroundColor: creditsPurchaseData.selectedPackage === '20' ? '#f8f9fa' : 'white'
                                }}
                                onClick={() => setCreditsPurchaseData({
                                    selectedPackage: '20',
                                    amount: 20,
                                    mistralCoins: 480,
                                    consultas: 60
                                })}
                            >
                                <CardContent>
                                    <Typography variant="h5" color="primary" gutterBottom>
                                        S/. 20.00
                                    </Typography>
                                    <Typography variant="h6" gutterBottom>
                                        = 480 Mistral Coins
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary">
                                        (60 consultas)
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Paquete S/. 40.00 */}
                        <Grid item xs={12} md={6}>
                            <Card 
                                sx={{ 
                                    cursor: 'pointer',
                                    border: creditsPurchaseData.selectedPackage === '40' ? '2px solid #4caf50' : '1px solid #e0e0e0',
                                    backgroundColor: creditsPurchaseData.selectedPackage === '40' ? '#f8f9fa' : 'white'
                                }}
                                onClick={() => setCreditsPurchaseData({
                                    selectedPackage: '40',
                                    amount: 40,
                                    mistralCoins: 960,
                                    consultas: 120
                                })}
                            >
                                <CardContent>
                                    <Typography variant="h5" color="primary" gutterBottom>
                                        S/. 40.00
                                    </Typography>
                                    <Typography variant="h6" gutterBottom>
                                        = 960 Mistral Coins
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary">
                                        (120 consultas)
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Paquete S/. 60.00 */}
                        <Grid item xs={12} md={6}>
                            <Card 
                                sx={{ 
                                    cursor: 'pointer',
                                    border: creditsPurchaseData.selectedPackage === '60' ? '2px solid #4caf50' : '1px solid #e0e0e0',
                                    backgroundColor: creditsPurchaseData.selectedPackage === '60' ? '#f8f9fa' : 'white'
                                }}
                                onClick={() => setCreditsPurchaseData({
                                    selectedPackage: '60',
                                    amount: 60,
                                    mistralCoins: 1440,
                                    consultas: 180
                                })}
                            >
                                <CardContent>
                                    <Typography variant="h5" color="primary" gutterBottom>
                                        S/. 60.00
                                    </Typography>
                                    <Typography variant="h6" gutterBottom>
                                        = 1,440 Mistral Coins
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary">
                                        (180 consultas)
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Paquete S/. 80.00 */}
                        <Grid item xs={12} md={6}>
                            <Card 
                                sx={{ 
                                    cursor: 'pointer',
                                    border: creditsPurchaseData.selectedPackage === '80' ? '2px solid #4caf50' : '1px solid #e0e0e0',
                                    backgroundColor: creditsPurchaseData.selectedPackage === '80' ? '#f8f9fa' : 'white'
                                }}
                                onClick={() => setCreditsPurchaseData({
                                    selectedPackage: '80',
                                    amount: 80,
                                    mistralCoins: 1920,
                                    consultas: 240
                                })}
                            >
                                <CardContent>
                                    <Typography variant="h5" color="primary" gutterBottom>
                                        S/. 80.00
                                    </Typography>
                                    <Typography variant="h6" gutterBottom>
                                        = 1,920 Mistral Coins
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary">
                                        (240 consultas)
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Paquete S/. 100.00 */}
                        <Grid item xs={12}>
                            <Card 
                                sx={{ 
                                    cursor: 'pointer',
                                    border: creditsPurchaseData.selectedPackage === '100' ? '2px solid #4caf50' : '1px solid #e0e0e0',
                                    backgroundColor: creditsPurchaseData.selectedPackage === '100' ? '#f8f9fa' : 'white'
                                }}
                                onClick={() => setCreditsPurchaseData({
                                    selectedPackage: '100',
                                    amount: 100,
                                    mistralCoins: 2400,
                                    consultas: 300
                                })}
                            >
                                <CardContent>
                                    <Typography variant="h5" color="primary" gutterBottom>
                                        S/. 100.00
                                    </Typography>
                                    <Typography variant="h6" gutterBottom>
                                        = 2,400 Mistral Coins
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary">
                                        (300 consultas)
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Resumen de selección */}
                        {creditsPurchaseData.selectedPackage && (
                            <Grid item xs={12}>
                                <Alert severity="info">
                                    <Typography variant="h6" gutterBottom>
                                        Resumen de Compra:
                                    </Typography>
                                    <Typography>
                                        <strong>Usuario:</strong> {selectedUser?.username}
                                    </Typography>
                                    <Typography>
                                        <strong>Paquete:</strong> S/. {creditsPurchaseData.amount}.00
                                    </Typography>
                                    <Typography>
                                        <strong>Mistral Coins:</strong> {creditsPurchaseData.mistralCoins.toLocaleString()}
                                    </Typography>
                                    <Typography>
                                        <strong>Consultas:</strong> {creditsPurchaseData.consultas}
                                    </Typography>
                                    <Typography>
                                        <strong>Créditos actuales:</strong> {selectedUser?.creditos_disponibles || 0}
                                    </Typography>
                                    <Typography>
                                        <strong>Créditos después:</strong> {(selectedUser?.creditos_disponibles || 0) + creditsPurchaseData.consultas}
                                    </Typography>
                                </Alert>
                            </Grid>
                        )}
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setCreditsPurchaseDialog(false)}>Cancelar</Button>
                    <Button 
                        variant="contained" 
                        color="success"
                        disabled={!creditsPurchaseData.selectedPackage}
                        onClick={async () => {
                            try {
                                const newCredits = (selectedUser?.creditos_disponibles || 0) + creditsPurchaseData.consultas;
                                
                                const response = await fetch(buildApiUrl(`/api/usuarios-web/${selectedUser?.id}`), {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ 
                                        creditos_disponibles: newCredits,
                                        tipo_activacion: 'credits'
                                    })
                                });
                                
                                if (response.ok) {
                                    showSnackbar(`¡Compra exitosa! ${creditsPurchaseData.consultas} créditos agregados`, 'success');
                                    setCreditsPurchaseDialog(false);
                                    fetchUsers();
                                    
                                    // Aquí se podría integrar con sistema de pagos real
                                    console.log(`Compra procesada: S/. ${creditsPurchaseData.amount}.00 por ${creditsPurchaseData.consultas} consultas`);
                                }
                            } catch (error) {
                                showSnackbar('Error al procesar la compra', 'error');
                            }
                        }}
                    >
                        Confirmar Compra - S/. {creditsPurchaseData.amount}.00
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Diálogo para exportar datos */}
            <Dialog open={exportDialog} onClose={() => setExportDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    <Box display="flex" alignItems="center" gap={1}>
                        <DownloadIcon color="info" />
                        Exportar Datos del Usuario
                    </Box>
                </DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <Alert severity="info">
                                Se exportarán todos los datos del usuario {selectedUser?.username} incluyendo:
                            </Alert>
                        </Grid>
                        <Grid item xs={12}>
                            <Box sx={{ pl: 2 }}>
                                <Typography variant="body2">• Información personal</Typography>
                                <Typography variant="body2">• Historial de uso</Typography>
                                <Typography variant="body2">• Transacciones de créditos</Typography>
                                <Typography variant="body2">• Estadísticas de consultas</Typography>
                                <Typography variant="body2">• Configuración del plan</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Formato de Exportación</InputLabel>
                                <Select defaultValue="json" label="Formato de Exportación">
                                    <MenuItem value="json">JSON</MenuItem>
                                    <MenuItem value="csv">CSV</MenuItem>
                                    <MenuItem value="pdf">PDF</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setExportDialog(false)}>Cancelar</Button>
                    <Button 
                        variant="contained" 
                        color="info"
                        onClick={async () => {
                            try {
                                // Aquí iría la lógica para exportar los datos
                                showSnackbar('Datos exportados exitosamente', 'success');
                                setExportDialog(false);
                            } catch (error) {
                                showSnackbar('Error al exportar datos', 'error');
                            }
                        }}
                    >
                        Exportar Datos
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Diálogo para crear/editar usuario */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>
                    {editingUser ? 'Editar Usuario Web' : 'Crear Usuario Web'}
                </DialogTitle>
                <DialogContent>
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Username"
                                    value={formData.username}
                                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    required
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Password"
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                                    required={!editingUser}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Plan</InputLabel>
                                    <Select
                                        value={formData.plan_tipo}
                                        onChange={(e) => setFormData({...formData, plan_tipo: e.target.value})}
                                        label="Plan"
                                    >
                                        <MenuItem value="basico">Básico</MenuItem>
                                        <MenuItem value="vip">VIP</MenuItem>
                                        <MenuItem value="doxer">Doxer</MenuItem>
                                        <MenuItem value="hacker">Hacker</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Créditos Iniciales"
                                    type="number"
                                    value={formData.creditos_disponibles}
                                    onChange={(e) => setFormData({...formData, creditos_disponibles: parseInt(e.target.value)})}
                                />
                            </Grid>
                        </Grid>
                    </form>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancelar</Button>
                    <Button type="submit" variant="contained" onClick={handleSubmit}>
                        {editingUser ? 'Actualizar' : 'Crear'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar para notificaciones */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({...snackbar, open: false})}
            >
                <Alert 
                    onClose={() => setSnackbar({...snackbar, open: false})} 
                    severity={snackbar.severity}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </div>
    );
};

export default WebUserList;
