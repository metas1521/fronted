import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Chip,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  People,
  Settings,
  Assessment,
  Payment,
  List,
  Add,
  Edit,
  Delete,
  Telegram,
  Person,
  Security,
  Logout,
  Notifications,
  Api
} from '@mui/icons-material';
import UserList from '../components/UserList';
import ComandoList from '../components/ComandoList';
import PagoList from '../components/PagoList';
import PlanList from '../components/PlanList';
import Estadisticas from '../components/Estadisticas';
import BotUserList from '../components/BotUserList';
import WebUserList from '../components/WebUserList';
import NotificationsPanel from '../components/NotificationsPanel';
import ApiPanel from '../components/ApiPanel';
import SecurityPanel from '../components/SecurityPanel';

const AdminPanel: React.FC<{ onLogout?: () => void }> = ({ onLogout }) => {
  const [selectedSection, setSelectedSection] = useState<string>('dashboard');
  const [addUserDialog, setAddUserDialog] = useState(false);
  const [addUserForm, setAddUserForm] = useState({
    username: '',
    password: '',
    nombre: '',
    nivelAccesoId: 1
  });

  const handleLogout = () => {
    // Usar la función onLogout que viene como prop
    if (onLogout) {
      onLogout();
    }
  };

  const handleAddUser = () => {
    // Lógica para agregar usuario
    setAddUserDialog(false);
    setAddUserForm({ username: '', password: '', nombre: '', nivelAccesoId: 1 });
  };

  const renderSection = () => {
    switch (selectedSection) {
      case 'dashboard':
        return <Estadisticas />;
      case 'users':
        return <WebUserList />;
      case 'bot-users':
        return <BotUserList />;
      case 'comandos':
        return <ComandoList />;
      case 'pagos':
        return <PagoList />;
      case 'planes':
        return <PlanList />;
      case 'notificaciones':
        return <NotificationsPanel />;
      case 'apis':
        return <ApiPanel />;
      case 'security':
        return <SecurityPanel />;
      default:
        return <Estadisticas />;
    }
  };

  const getSectionIcon = (section: string) => {
    switch (section) {
      case 'dashboard':
        return <Assessment />;
      case 'users':
        return <People />;
      case 'bot-users':
        return <Telegram />;
      case 'comandos':
        return <List />;
      case 'pagos':
        return <Payment />;
      case 'planes':
        return <Settings />;
      case 'notificaciones':
        return <Notifications />;
      case 'apis':
        return <Api />;
      case 'security':
        return <Security />;
      default:
        return <Assessment />;
    }
  };

  const getSectionTitle = (section: string) => {
    switch (section) {
      case 'dashboard':
        return 'Dashboard';
      case 'users':
        return 'Usuarios Web - Móvil Pro';
      case 'bot-users':
        return 'Usuarios Bot';
      case 'comandos':
        return 'Comandos';
      case 'pagos':
        return 'Pagos';
      case 'planes':
        return 'Planes';
      case 'notificaciones':
        return 'Notificaciones';
      case 'apis':
        return 'APIs';
      case 'security':
        return 'Seguridad';
      default:
        return 'Dashboard';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Panel de Administración
        </Typography>
        <Box display="flex" gap={2} alignItems="center">
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setAddUserDialog(true)}
          >
            Agregar Usuario
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<Logout />}
            onClick={handleLogout}
            sx={{ minWidth: 120 }}
          >
            Salir
          </Button>
        </Box>
      </Box>

      {/* Navegación */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          {[
            { key: 'dashboard', label: 'Dashboard' },
            { key: 'users', label: 'Usuarios Web - Móvil Pro' },
            { key: 'bot-users', label: 'Usuarios Bot' },
            { key: 'comandos', label: 'Comandos' },
            { key: 'pagos', label: 'Pagos' },
            { key: 'planes', label: 'Planes' },
            { key: 'notificaciones', label: 'Notificaciones' },
            { key: 'apis', label: 'APIs' },
            { key: 'security', label: 'Seguridad' }
          ].map((item) => (
            <Grid key={item.key}>
              <Button
                variant={selectedSection === item.key ? 'contained' : 'outlined'}
                startIcon={getSectionIcon(item.key)}
                onClick={() => setSelectedSection(item.key)}
                sx={{ minWidth: 150 }}
              >
                {item.label}
              </Button>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Contenido de la sección */}
      <Paper sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" mb={3}>
          {getSectionIcon(selectedSection)}
          <Typography variant="h5" component="h2" sx={{ ml: 2 }}>
            {getSectionTitle(selectedSection)}
          </Typography>
        </Box>
        {renderSection()}
      </Paper>

      {/* Dialog para agregar usuario */}
      <Dialog open={addUserDialog} onClose={() => setAddUserDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar Nuevo Usuario</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Username"
              value={addUserForm.username}
              onChange={(e) => setAddUserForm({ ...addUserForm, username: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={addUserForm.password}
              onChange={(e) => setAddUserForm({ ...addUserForm, password: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Nombre"
              value={addUserForm.nombre}
              onChange={(e) => setAddUserForm({ ...addUserForm, nombre: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Nivel de Acceso"
              type="number"
              value={addUserForm.nivelAccesoId}
              onChange={(e) => setAddUserForm({ ...addUserForm, nivelAccesoId: parseInt(e.target.value) })}
              inputProps={{ min: 1, max: 5 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddUserDialog(false)}>Cancelar</Button>
          <Button onClick={handleAddUser} variant="contained" color="primary">
            Agregar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminPanel;


