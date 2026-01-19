import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  CircularProgress
} from '@mui/material';
import {
  People,
  Telegram,
  CheckCircle,
  Cancel,
  Assessment,
  TrendingUp
} from '@mui/icons-material';
import axios from 'axios';
import { buildApiUrl } from '../config/api';

interface Stats {
  totalUsers: number;
  totalBotUsers: number;
  totalWebUsers: number;
  activeBotUsers: number;
  inactiveBotUsers: number;
  totalCommands: number;
  totalPayments: number;
}

const Estadisticas: React.FC = () => {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalBotUsers: 0,
    totalWebUsers: 0,
    activeBotUsers: 0,
    inactiveBotUsers: 0,
    totalCommands: 0,
    totalPayments: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      const token = localStorage.getItem('token');
      const [botUsersResponse, webStatsResponse] = await Promise.all([
        axios.get(buildApiUrl('/api/usuarios'), { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(buildApiUrl('/api/usuarios-web/stats'), { headers: { Authorization: `Bearer ${token}` } })
      ]);

      const botUsers = botUsersResponse.data;
      const webStats = webStatsResponse.data;
      
      // Obtener comandos (ruta temporalmente deshabilitada)
      // const commandsResponse = await axios.get('http://localhost:4000/api/comandos');
      // const commands = commandsResponse.data;
      
      // Obtener pagos (ruta temporalmente deshabilitada)
      // const paymentsResponse = await axios.get('http://localhost:4000/api/pagos');
      // const payments = paymentsResponse.data;
      
      // Calcular estadísticas
      const totalBotUsers = botUsers.filter((user: any) => 
        user.tipo === 'telegram_bot' || 
        (user.user_id && user.user_id.toString().length > 8)
      ).length;
      const activeBotUsers = botUsers.filter((user: any) => user.activo).length;
      const inactiveBotUsers = botUsers.filter((user: any) => !user.activo).length;
      const totalWebUsers = webStats?.totalUsers || 0;
      const totalUsers = totalBotUsers + totalWebUsers;
      
      setStats({
        totalUsers,
        totalBotUsers,
        totalWebUsers,
        activeBotUsers,
        inactiveBotUsers,
        totalCommands: 0, // Temporalmente deshabilitado
        totalPayments: 0  // Temporalmente deshabilitado
      });
      
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        📊 Resumen General del Sistema
      </Typography>
      
      <Grid container spacing={3}>
        {/* Total de Usuarios */}
        <Grid item>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <People sx={{ fontSize: 32, color: '#1976D2', mr: 2 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {stats.totalUsers}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Usuarios
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Usuarios del Bot */}
        <Grid item>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Telegram sx={{ fontSize: 32, color: '#25D366', mr: 2 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {stats.totalBotUsers}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Usuarios Bot
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Usuarios Activos */}
        <Grid item>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <CheckCircle sx={{ fontSize: 32, color: '#4CAF50', mr: 2 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {stats.activeBotUsers}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Usuarios Activos
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Usuarios Inactivos */}
        <Grid item>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Cancel sx={{ fontSize: 32, color: '#FF9800', mr: 2 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {stats.inactiveBotUsers}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Usuarios Inactivos
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Total de Comandos */}
        <Grid item>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Assessment sx={{ fontSize: 32, color: '#9C27B0', mr: 2 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {stats.totalCommands}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total de Comandos
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Total de Pagos */}
        <Grid item xs={12} sm={6} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <TrendingUp sx={{ fontSize: 32, color: '#F44336', mr: 2 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {stats.totalPayments}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total de Pagos
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Resumen de estado */}
      <Box mt={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              📈 Estado del Sistema
            </Typography>
            <Box display="flex" gap={2} flexWrap="wrap">
              <Chip 
                label={`Usuarios Web: ${stats.totalWebUsers}`} 
                color="primary" 
                variant="outlined" 
              />
              <Chip 
                label={`Usuarios Bot: ${stats.totalBotUsers}`} 
                color="success" 
                variant="outlined" 
              />
              <Chip 
                label={`Bot activos: ${stats.activeBotUsers}`} 
                color="success" 
              />
              <Chip 
                label={`Bot inactivos: ${stats.inactiveBotUsers}`} 
                color="warning" 
              />
              <Chip 
                label={`Comandos: ${stats.totalCommands}`} 
                color="info" 
                variant="outlined" 
              />
              <Chip 
                label={`Pagos: ${stats.totalPayments}`} 
                color="secondary" 
                variant="outlined" 
              />
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default Estadisticas; 