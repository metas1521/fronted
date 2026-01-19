import React, { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, CircularProgress } from '@mui/material';
import axios from 'axios';
import { buildApiUrl } from '../config/api';

const Dashboard: React.FC = () => {
    const [usuarios, setUsuarios] = useState<number | null>(null);
    const [pagos, setPagos] = useState<number | null>(null);
    const [montoTotal, setMontoTotal] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError('');
            try {
                const token = localStorage.getItem('token');
                const [usuariosRes, pagosStats] = await Promise.all([
                    axios.get(buildApiUrl('/api/usuarios'), { headers: { Authorization: `Bearer ${token}` } }),
                    axios.get(buildApiUrl('/api/pagos/estadisticas'), { headers: { Authorization: `Bearer ${token}` } })
                ]);
                setUsuarios(usuariosRes.data.length);
                setPagos(pagosStats.data.totalPagos);
                setMontoTotal(pagosStats.data.totalIngresos);
            } catch (err) {
                setError('Error al cargar datos del dashboard');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <CircularProgress />;
    if (error) return <Typography color="error">{error}</Typography>;

    return (
        <Box p={3}>
            <Typography variant="h4" gutterBottom>Panel de Control</Typography>
            <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                    <Paper elevation={3} sx={{ p: 3, textAlign: 'center' }}>
                        <Typography variant="h6">Usuarios registrados</Typography>
                        <Typography variant="h3" color="primary">{usuarios}</Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Paper elevation={3} sx={{ p: 3, textAlign: 'center' }}>
                        <Typography variant="h6">Pagos realizados</Typography>
                        <Typography variant="h3" color="primary">{pagos}</Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Paper elevation={3} sx={{ p: 3, textAlign: 'center' }}>
                        <Typography variant="h6">Monto total recibido</Typography>
                        <Typography variant="h3" color="primary">${montoTotal?.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</Typography>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Dashboard; 