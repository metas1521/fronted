import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Chip,
    Alert,
    Grid,
    Card,
    CardContent,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Snackbar
} from '@mui/material';
import {
    Security,
    Block,
    LocationOn,
    Computer,
    AccessTime,
    Flag,
    Refresh,
    Visibility,
    Delete
} from '@mui/icons-material';
import axios from 'axios';
import { buildApiUrl, API_BASE_URL } from '../config/api';

interface AttackLog {
    timestamp: string;
    ip: {
        real: string;
        proxy: string;
        forwarded: string;
        realIP: string;
    };
    location: {
        country: string;
        region: string;
        city: string;
        coordinates: string;
        timezone: string;
        isp: string;
    };
    device: {
        browser: string;
        os: string;
        device: string;
        cpu: string;
        engine: string;
    };
    attackType: string;
    severity: string;
    blocked: boolean;
}

interface SecurityStats {
    totalAttacks: number;
    recentAttacks: AttackLog[];
    countryStats: Record<string, number>;
    attackTypeStats: Record<string, number>;
    last24Hours: number;
}

interface BackendSecurityLog {
    id: number;
    ip: string;
    path: string;
    method: string;
    userAgent?: string | null;
    reason?: string | null;
    severity?: string | null;
    country?: string | null;
    city?: string | null;
    isp?: string | null;
    timezone?: string | null;
    createdAt: string;
}

const SecurityPanel: React.FC = () => {
    const [attackLogs, setAttackLogs] = useState<AttackLog[]>([]);
    const [securityStats, setSecurityStats] = useState<SecurityStats | null>(null);
    const [loading, setLoading] = useState(false);
    const [blockDialog, setBlockDialog] = useState(false);
    const [selectedIP, setSelectedIP] = useState('');
    const [blockReason, setBlockReason] = useState('');
    const [blockDuration, setBlockDuration] = useState(3600);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as any });

    const apiBase = API_BASE_URL;

    const fetchSecurityData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [logsResponse, statsResponse] = await Promise.all([
                axios.get(`${apiBase}/api/security/logs`, { headers }),
                axios.get(`${apiBase}/api/security/stats`, { headers })
            ]);

            const backendLogs: BackendSecurityLog[] = logsResponse.data.logs || [];
            const mappedLogs: AttackLog[] = backendLogs.map(l => ({
                timestamp: l.createdAt,
                ip: {
                    real: l.ip,
                    proxy: '',
                    forwarded: '',
                    realIP: l.ip
                },
                location: {
                    country: l.country || 'N/A',
                    region: '',
                    city: l.city || '',
                    coordinates: '',
                    timezone: l.timezone || '',
                    isp: l.isp || ''
                },
                device: {
                    browser: l.userAgent || '',
                    os: '',
                    device: '',
                    cpu: '',
                    engine: ''
                },
                attackType: l.reason || 'desconocido',
                severity: l.severity || 'low',
                blocked: false
            }));

            setAttackLogs(mappedLogs);
            setSecurityStats(statsResponse.data);
        } catch (error) {
            console.error('Error obteniendo datos de seguridad:', error);
            setSnackbar({
                open: true,
                message: 'Error obteniendo datos de seguridad',
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSecurityData();
        // Actualizar cada 30 segundos
        const interval = setInterval(fetchSecurityData, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleBlockIP = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            await axios.post(`${apiBase}/api/security/block`, {
                ip: selectedIP,
                reason: blockReason,
                duration: blockDuration
            }, { headers });

            setSnackbar({
                open: true,
                message: `IP ${selectedIP} bloqueada exitosamente`,
                severity: 'success'
            });

            setBlockDialog(false);
            setSelectedIP('');
            setBlockReason('');
            setBlockDuration(3600);
            fetchSecurityData();
        } catch (error) {
            setSnackbar({
                open: true,
                message: 'Error bloqueando IP',
                severity: 'error'
            });
        }
    };

    const handleUnblockIP = async (ip: string) => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            await axios.delete(`${apiBase}/api/security/unblock/${ip}`, { headers });

            setSnackbar({
                open: true,
                message: `IP ${ip} desbloqueada exitosamente`,
                severity: 'success'
            });

            fetchSecurityData();
        } catch (error) {
            setSnackbar({
                open: true,
                message: 'Error desbloqueando IP',
                severity: 'error'
            });
        }
    };

    const formatTimestamp = (timestamp: string) => {
        return new Date(timestamp).toLocaleString('es-ES');
    };

    const getSeverityColor = (severity: string) => {
        switch (severity.toLowerCase()) {
            case 'high': return 'error';
            case 'medium': return 'warning';
            case 'low': return 'info';
            default: return 'default';
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Security sx={{ mr: 2, fontSize: 40, color: 'error.main' }} />
                <Typography variant="h4" component="h1">
                    Panel de Seguridad
                </Typography>
                <Button
                    startIcon={<Refresh />}
                    onClick={fetchSecurityData}
                    sx={{ ml: 'auto' }}
                    disabled={loading}
                >
                    Actualizar
                </Button>
            </Box>

            {/* Estadísticas principales */}
            {securityStats && (
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>
                                    Total Ataques
                                </Typography>
                                <Typography variant="h4" color="error.main">
                                    {securityStats.totalAttacks}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>
                                    Últimas 24h
                                </Typography>
                                <Typography variant="h4" color="warning.main">
                                    {securityStats.last24Hours}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>
                                    Países Únicos
                                </Typography>
                                <Typography variant="h4" color="info.main">
                                    {Object.keys(securityStats.countryStats).length}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>
                                    Tipos de Ataque
                                </Typography>
                                <Typography variant="h4" color="secondary.main">
                                    {Object.keys(securityStats.attackTypeStats).length}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {/* Logs de ataques */}
            <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                    🚨 Logs de Ataques en Tiempo Real
                </Typography>
                
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Timestamp</TableCell>
                                <TableCell>IP Atacante</TableCell>
                                <TableCell>Ubicación</TableCell>
                                <TableCell>Dispositivo</TableCell>
                                <TableCell>Tipo de Ataque</TableCell>
                                <TableCell>Severidad</TableCell>
                                <TableCell>Acciones</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {attackLogs.map((log, index) => (
                                <TableRow key={index} sx={{ backgroundColor: log.blocked ? '#fff3e0' : 'inherit' }}>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <AccessTime sx={{ mr: 1, fontSize: 16 }} />
                                            {formatTimestamp(log.timestamp)}
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Box>
                                            <Typography variant="body2" fontWeight="bold">
                                                {log.ip.real}
                                            </Typography>
                                            {log.ip.proxy && (
                                                <Typography variant="caption" color="textSecondary">
                                                    Proxy: {log.ip.proxy}
                                                </Typography>
                                            )}
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <LocationOn sx={{ mr: 1, fontSize: 16, color: 'primary.main' }} />
                                            <Box>
                                                <Typography variant="body2">
                                                    {log.location.city}, {log.location.country}
                                                </Typography>
                                                <Typography variant="caption" color="textSecondary">
                                                    {log.location.isp}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <Computer sx={{ mr: 1, fontSize: 16, color: 'secondary.main' }} />
                                            <Box>
                                                <Typography variant="body2">
                                                    {log.device.os}
                                                </Typography>
                                                <Typography variant="caption" color="textSecondary">
                                                    {log.device.browser}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={log.attackType}
                                            color="error"
                                            size="small"
                                            icon={<Flag />}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={log.severity}
                                            color={getSeverityColor(log.severity) as any}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', gap: 1 }}>
                                            <IconButton
                                                size="small"
                                                onClick={() => {
                                                    setSelectedIP(log.ip.real);
                                                    setBlockDialog(true);
                                                }}
                                                color="error"
                                            >
                                                <Block />
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                onClick={() => handleUnblockIP(log.ip.real)}
                                                color="success"
                                            >
                                                <Delete />
                                            </IconButton>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Diálogo para bloquear IP */}
            <Dialog open={blockDialog} onClose={() => setBlockDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>🚫 Bloquear IP: {selectedIP}</DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        label="Razón del bloqueo"
                        value={blockReason}
                        onChange={(e) => setBlockReason(e.target.value)}
                        margin="normal"
                        multiline
                        rows={3}
                    />
                    <FormControl fullWidth margin="normal">
                        <InputLabel>Duración del bloqueo</InputLabel>
                        <Select
                            value={blockDuration}
                            onChange={(e) => setBlockDuration(e.target.value as number)}
                        >
                            <MenuItem value={900}>15 minutos</MenuItem>
                            <MenuItem value={3600}>1 hora</MenuItem>
                            <MenuItem value={86400}>24 horas</MenuItem>
                            <MenuItem value={604800}>1 semana</MenuItem>
                            <MenuItem value={2592000}>1 mes</MenuItem>
                        </Select>
                    </FormControl>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setBlockDialog(false)}>Cancelar</Button>
                    <Button onClick={handleBlockIP} variant="contained" color="error">
                        Bloquear IP
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar para notificaciones */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default SecurityPanel;
