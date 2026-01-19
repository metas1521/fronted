import React, { useState, useEffect } from 'react';
import { buildApiUrl } from '../config/api';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Tooltip,
  FormControl,
  FormControlLabel,
  Radio,
  Select,
  MenuItem,
  InputLabel
} from '@mui/material';
import {
  CheckCircle,
  Cancel,
  Edit,
  Delete,
  Telegram,
  Person,
  CalendarToday,
  Security,
  Visibility,
  History,
  PersonAdd
} from '@mui/icons-material';
import axios from 'axios';

interface BotUser {
  id: number;
  user_id: string;
  username: string;
  nombre: string;
  tipo: string;
  activo: boolean;
  fecha_registro: string;
  nivelAccesoId: number;
  // Campos del sistema de activación del bot
  tipo_activacion?: 'plan' | 'credits' | null;
  plan_activo?: 'basico' | 'vip' | 'doxer' | 'hacker' | null;
  creditos_disponibles?: number;
  consultas_usadas?: number;
  // NOTA: Estos campos se mapean desde el backend
  fecha_activacion?: string; // Se mapea desde fecha_registro
  fecha_expiracion?: string; // Se mapea desde fechaExpiracion
}

const BotUserList: React.FC = () => {
  const [users, setUsers] = useState<BotUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editDialog, setEditDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<BotUser | null>(null);
  const [editForm, setEditForm] = useState({
    nombre: '',
    activo: false,
    nivelAccesoId: 1
  });

  useEffect(() => {
    fetchBotUsers();
  }, []);

  const fetchBotUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(buildApiUrl('/api/usuarios'));
      
      // Filtrar solo usuarios del bot (tipo: "telegram_bot" o que tengan user_id de Telegram)
      const botUsers = response.data.filter((user: any) => 
        user.tipo === 'telegram_bot' || 
        (user.user_id && user.user_id.toString().length > 8) // IDs de Telegram suelen ser largos
      );
      
      setUsers(botUsers);
      setError(null);
    } catch (err) {
      setError('Error al cargar usuarios del bot');
      console.error('Error fetching bot users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (user: BotUser) => {
    setSelectedUser(user);
    setEditForm({
      nombre: user.nombre || '',
      activo: user.activo,
      nivelAccesoId: user.nivelAccesoId || 1
    });
    setEditDialog(true);
  };

  const [activationDialog, setActivationDialog] = useState(false);
  const [selectedUserForActivation, setSelectedUserForActivation] = useState<BotUser | null>(null);
  const [activationType, setActivationType] = useState<'plan' | 'credits' | ''>('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [selectedCredits, setSelectedCredits] = useState('');
  
  // Estados para diálogos de detalles e historial
  const [detailsDialog, setDetailsDialog] = useState(false);
  const [selectedUserForDetails, setSelectedUserForDetails] = useState<BotUser | null>(null);
  const [historyDialog, setHistoryDialog] = useState(false);
  const [selectedUserForHistory, setSelectedUserForHistory] = useState<BotUser | null>(null);
  const [userHistory, setUserHistory] = useState<any[]>([]);
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [historyLoading, setHistoryLoading] = useState(false);
  
  // Estados para diálogo de creación manual
  const [createDialog, setCreateDialog] = useState(false);
  const [createForm, setCreateForm] = useState({
    username: '',
    nombre: '',
    user_id: '',
    tipo_activacion: 'plan' as 'plan' | 'credits',
    plan_activo: 'basico' as 'basico' | 'vip' | 'doxer' | 'hacker',
    creditos_disponibles: 0
  });

  const handleToggleActive = async (userId: number, currentActive: boolean) => {
    try {
      if (currentActive) {
        // Desactivar usuario
        if (window.confirm('¿Estás seguro de que quieres desactivar este usuario?')) {
          await axios.put(buildApiUrl(`/api/usuarios/${userId}`), {
            activo: false,
            tipo_activacion: null,
            plan_activo: null,
            creditos_disponibles: 0
          });
          alert('⚠️ Usuario desactivado exitosamente');
          fetchBotUsers();
        }
      } else {
        // Activar usuario - mostrar diálogo de activación
        const user = users.find(u => u.id === userId);
        if (user) {
          setSelectedUserForActivation(user);
          setActivationDialog(true);
        }
      }
    } catch (err) {
      console.error('Error toggling user status:', err);
      alert('❌ Error al cambiar el estado del usuario');
    }
  };

  const handleActivateUser = async () => {
    if (!selectedUserForActivation || !activationType) return;

    try {
      let activationData: any = {
        activo: true,
        tipo_activacion: activationType,
        consultas_usadas: 0 // Inicializar contador de consultas
      };

      if (activationType === 'plan') {
        // Calcular fechas para plan mensual
        const fechaActivacion = new Date();
        const fechaExpiracion = new Date();
        fechaExpiracion.setDate(fechaExpiracion.getDate() + 30); // 30 días
        
        activationData.plan_activo = selectedPlan;
        activationData.creditos_disponibles = 0;
        // NOTA: El backend convierte estos nombres a los campos correctos de Prisma
        activationData.fecha_activacion = fechaActivacion.toISOString(); // Se convierte a fecha_registro
        activationData.fecha_expiracion = fechaExpiracion.toISOString(); // Se convierte a fechaExpiracion
      } else if (activationType === 'credits') {
        activationData.plan_activo = null;
        activationData.creditos_disponibles = parseInt(selectedCredits);
        // NOTA: El backend convierte estos nombres a los campos correctos de Prisma
        activationData.fecha_activacion = new Date().toISOString(); // Se convierte a fecha_registro
        activationData.fecha_expiracion = null; // Los créditos no expiran
      }

              console.log('[DEBUG] Activando usuario con datos:', activationData);
      
      await axios.put(buildApiUrl(`/api/usuarios/${selectedUserForActivation.id}`), activationData);
      
      // Mostrar mensaje de éxito profesional
      let mensajeExito = '';
      if (activationType === 'plan') {
        const planInfo = {
          basico: { nombre: 'BÁSICO', comandos: 10, precio: 'S/. 25.00' },
          vip: { nombre: 'VIP', comandos: 20, precio: 'S/. 50.00' },
          doxer: { nombre: 'DOXER', comandos: 30, precio: 'S/. 75.00' },
          hacker: { nombre: 'HACKER', comandos: 'ilimitados', precio: 'S/. 100.00' }
        };
        const plan = planInfo[selectedPlan as keyof typeof planInfo];
        const fechaExpiracion = new Date();
        fechaExpiracion.setDate(fechaExpiracion.getDate() + 30);
        
        mensajeExito = `✅ **PLAN ACTIVADO EXITOSAMENTE**\n\n` +
          `Usuario: @${selectedUserForActivation.username}\n` +
          `Plan: ${plan.nombre}\n` +
          `Precio: ${plan.precio}\n` +
          `Comandos: ${plan.comandos}\n` +
          `Duracion: 30 dias\n` +
          `Expira: ${fechaExpiracion.toLocaleDateString('es-ES')}\n\n` +
          `El usuario ahora puede usar todos los comandos disponibles segun su plan.`;
      } else if (activationType === 'credits') {
        const creditos = parseInt(selectedCredits);
        const consultas = creditos / 8;
        const precio = creditos === 480 ? 'S/. 20.00' : 
                      creditos === 960 ? 'S/. 40.00' : 
                      creditos === 1440 ? 'S/. 60.00' : 
                      creditos === 1920 ? 'S/. 80.00' : 'S/. 100.00';
        
        mensajeExito = `CREDITOS ACTIVADOS EXITOSAMENTE\n\n` +
          `Usuario: @${selectedUserForActivation.username}\n` +
          `Creditos: ${creditos} Mistral Coins\n` +
          `Precio: ${precio}\n` +
          `Consultas disponibles: ${consultas}\n` +
          `Cada consulta cuesta 8 Mistral Coins\n\n` +
          `El usuario puede comenzar a realizar consultas inmediatamente.`;
      }

      alert(mensajeExito);
      setActivationDialog(false);
      setSelectedUserForActivation(null);
      setActivationType('');
      setSelectedPlan('');
      setSelectedCredits('');
      fetchBotUsers();
    } catch (err) {
      console.error('❌ Error activating user:', err);
      console.error('❌ Error details:', err.response?.data || err.message);
      alert(`❌ Error al activar el usuario: ${err.response?.data?.error || err.message}`);
    }
  };

  const handleRenewal = async (user: BotUser) => {
    if (!user.plan_activo) {
      alert('❌ Este usuario no tiene un plan activo para renovar');
      return;
    }

    if (window.confirm(`¿Estás seguro de que quieres renovar el plan ${user.plan_activo.toUpperCase()} de @${user.username}?`)) {
      try {
        // Calcular nueva fecha de expiración (30 días desde HOY, no desde la fecha anterior)
        const newExpirationDate = new Date();
        newExpirationDate.setDate(newExpirationDate.getDate() + 30);
        
        // Resetear contador de consultas y actualizar fechas
        // NOTA: El backend convierte estos nombres a los campos correctos de Prisma
        const renewalData = {
          fecha_activacion: new Date().toISOString(), // Se convierte a fecha_registro
          fecha_expiracion: newExpirationDate.toISOString(), // Se convierte a fechaExpiracion
          consultas_usadas: 0, // Resetear contador mensual
          activo: true // Asegurar que esté activo
        };

        console.log('🔄 [DEBUG] Renovando plan con datos:', renewalData);
        
        await axios.put(buildApiUrl(`/api/usuarios/${user.id}`), renewalData);
        
        // Mostrar mensaje de éxito
        const planInfo = {
          basico: { nombre: 'BÁSICO', comandos: 10, precio: 'S/. 25.00' },
          vip: { nombre: 'VIP', comandos: 20, precio: 'S/. 50.00' },
          doxer: { nombre: 'DOXER', comandos: 30, precio: 'S/. 75.00' },
          hacker: { nombre: 'HACKER', comandos: 'ilimitados', precio: 'S/. 100.00' }
        };
        
        const plan = planInfo[user.plan_activo as keyof typeof planInfo];
        const mensajeExito = `PLAN RENOVADO EXITOSAMENTE\n\n` +
          `Usuario: @${user.username}\n` +
          `Plan: ${plan.nombre}\n` +
          `Precio: ${plan.precio}\n` +
          `Comandos: ${plan.comandos}\n` +
          `Nueva expiracion: ${newExpirationDate.toLocaleDateString('es-ES')}\n` +
          `Contador de consultas reseteado a 0\n\n` +
          `El usuario puede continuar usando su plan por 30 dias mas.`;
        
        alert(mensajeExito);
        fetchBotUsers(); // Recargar lista
      } catch (err) {
        console.error('❌ Error renovando plan:', err);
        alert(`❌ Error al renovar el plan: ${err.response?.data?.error || err.message}`);
      }
    }
  };

  const handleViewDetails = (user: BotUser) => {
    setSelectedUserForDetails(user);
    setDetailsDialog(true);
  };

  const handleViewHistory = async (user: BotUser) => {
    setSelectedUserForHistory(user);
    setHistoryDialog(true);
    setHistoryLoading(true);
    
    try {
      // Aquí puedes hacer una llamada a la API para obtener el historial del usuario
      // Por ahora usaremos datos simulados
      const mockHistory = [
        {
          id: 1,
          fecha: new Date().toISOString(),
          tipo: 'plan',
          descripcion: `Activación plan ${user.plan_activo?.toUpperCase() || 'N/A'}`,
          monto: user.plan_activo === 'basico' ? 25.00 : 
                 user.plan_activo === 'vip' ? 50.00 : 
                 user.plan_activo === 'doxer' ? 75.00 : 
                 user.plan_activo === 'hacker' ? 100.00 : 0,
          estado: 'completado'
        },
        {
          id: 2,
          fecha: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          tipo: 'renovacion',
          descripcion: `Renovación plan ${user.plan_activo?.toUpperCase() || 'N/A'}`,
          monto: user.plan_activo === 'basico' ? 25.00 : 
                 user.plan_activo === 'vip' ? 50.00 : 
                 user.plan_activo === 'doxer' ? 75.00 : 
                 user.plan_activo === 'hacker' ? 100.00 : 0,
          estado: 'completado'
        }
      ];
      
      setUserHistory(mockHistory);
    } catch (err) {
      console.error('Error cargando historial:', err);
      setUserHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleCreateUser = async () => {
    if (!createForm.username || !createForm.nombre) {
      alert('Username y Nombre son campos obligatorios');
      return;
    }

    try {
      // Preparar datos para la creación
      const userData = {
        username: createForm.username,
        nombre: createForm.nombre,
        user_id: createForm.user_id || null,
        password: 'temp_password_' + Math.random().toString(36).substr(2, 9), // Contraseña temporal
        tipo: 'telegram_bot',
        tipo_activacion: createForm.tipo_activacion,
        plan_activo: createForm.tipo_activacion === 'plan' ? createForm.plan_activo : null,
        creditos_disponibles: createForm.tipo_activacion === 'credits' ? createForm.creditos_disponibles : 0,
        consultas_usadas: 0,
        activo: false, // Por defecto inactivo hasta que se active
        nivelAccesoId: 2 // Nivel básico por defecto
      };

      console.log('[DEBUG] Creando usuario bot con datos:', userData);
      
      // Crear usuario en el backend
      const response = await axios.post(buildApiUrl('/api/usuarios'), userData);
      
      if (response.data.ok) {
        alert(`USUARIO BOT CREADO EXITOSAMENTE\n\n` +
              `Username: @${createForm.username}\n` +
              `Nombre: ${createForm.nombre}\n` +
              `User ID: ${createForm.user_id || 'No especificado'}\n` +
              `Tipo: ${createForm.tipo_activacion === 'plan' ? `Plan ${createForm.plan_activo?.toUpperCase()}` : 'Créditos'}\n` +
              `Créditos: ${createForm.creditos_disponibles}\n\n` +
              `El usuario está creado pero INACTIVO. Debes activarlo manualmente.`);
        
        // Limpiar formulario y cerrar diálogo
        setCreateForm({
          username: '',
          nombre: '',
          user_id: '',
          tipo_activacion: 'plan',
          plan_activo: 'basico',
          creditos_disponibles: 0
        });
        setCreateDialog(false);
        
        // Recargar lista de usuarios
        fetchBotUsers();
      }
    } catch (err) {
      console.error('Error creando usuario:', err);
      alert(`Error al crear el usuario: ${err.response?.data?.error || err.message}`);
    }
  };

  const resetCreateForm = () => {
    setCreateForm({
      username: '',
      nombre: '',
      user_id: '',
      tipo_activacion: 'plan',
      plan_activo: 'basico',
      creditos_disponibles: 0
        });
      };

  const handleDeleteUser = async (userId: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
      try {
        await axios.delete(buildApiUrl(`/api/usuarios/${userId}`));
        alert('✅ Usuario eliminado exitosamente');
        fetchBotUsers(); // Recargar lista
      } catch (err) {
        console.error('Error deleting user:', err);
        alert('❌ Error al eliminar el usuario');
      }
    }
  };

  const handleSaveEdit = async () => {
    if (!selectedUser) return;

    try {
      await axios.put(buildApiUrl(`/api/usuarios/${selectedUser.id}`), editForm);
      setEditDialog(false);
      setSelectedUser(null);
      alert('✅ Usuario actualizado exitosamente');
      fetchBotUsers(); // Recargar lista
    } catch (err) {
      console.error('Error updating user:', err);
      alert('❌ Error al actualizar el usuario');
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'N/A';
    }
  };

  const getNivelAccesoLabel = (nivel: number) => {
    const niveles = {
      1: 'BÁSICO',
      2: 'PREMIUM',
      3: 'PRO',
      4: 'VIP',
      5: 'DOXER'
    };
    return niveles[nivel as keyof typeof niveles] || 'N/A';
  };

  const getPlanStatus = (user: BotUser) => {
    if (!user.activo || !user.tipo_activacion) {
      return { status: 'inactivo', color: 'warning', text: 'Inactivo' };
    }

    if (user.tipo_activacion === 'credits') {
      const creditos = user.creditos_disponibles || 0;
      if (creditos > 0) {
        return { status: 'creditos', color: 'info', text: `${creditos} créditos` };
      } else {
        return { status: 'sin_creditos', color: 'error', text: 'Sin créditos' };
      }
    }

    if (user.tipo_activacion === 'plan' && user.plan_activo) {
      const planInfo = {
        basico: { nombre: 'BÁSICO', comandos: 10, color: 'success' },
        vip: { nombre: 'VIP', comandos: 20, color: 'primary' },
        doxer: { nombre: 'DOXER', comandos: 30, color: 'secondary' },
        hacker: { nombre: 'HACKER', comandos: '∞', color: 'error' }
      };
      
      const plan = planInfo[user.plan_activo as keyof typeof planInfo];
      const consultasUsadas = user.consultas_usadas || 0;
      const limite = plan.comandos === '∞' ? 999999 : plan.comandos;
      
      // Verificar si el plan ha expirado
      if (user.fecha_expiracion) {
        const expiracion = new Date(user.fecha_expiracion);
        const ahora = new Date();
        
        if (ahora > expiracion) {
          return { 
            status: 'expirado', 
            color: 'error', 
            text: `${plan.nombre} EXPIRADO`,
            expired: true
          };
        }
      }
      
      // Verificar si se agotó el límite mensual
      if (consultasUsadas >= limite) {
        return { 
          status: 'agotado', 
          color: 'warning', 
          text: `${plan.nombre} AGOTADO`,
          exhausted: true
        };
      }
      
      return { 
        status: 'activo', 
        color: plan.color as any, 
        text: `${plan.nombre} (${consultasUsadas}/${limite})`
      };
    }

    return { status: 'desconocido', color: 'default', text: 'Desconocido' };
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header responsivo */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' }, 
        alignItems: { xs: 'flex-start', sm: 'center' }, 
        justifyContent: 'space-between',
        mb: 3,
        gap: 2
      }}>
        <Box display="flex" alignItems="center">
          <Telegram sx={{ 
            fontSize: { xs: 24, sm: 32 }, 
            color: '#1976D2', 
            mr: { xs: 1, sm: 2 } 
          }} />
          <Typography variant="h4" component="h1" sx={{ 
            fontSize: { xs: '1.5rem', sm: '2.125rem' }
          }}>
            Usuarios Bot
          </Typography>
        </Box>
        
        {/* Botón responsivo para crear usuario */}
        <Button
          variant="contained"
          color="primary"
          startIcon={<PersonAdd />}
          onClick={() => setCreateDialog(true)}
          fullWidth={false}
          sx={{
            backgroundColor: '#1976d2',
            minWidth: { xs: '100%', sm: 'auto' },
            '&:hover': {
              backgroundColor: '#1565c0'
            }
          }}
        >
          Crear Usuario Bot Manual
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Resumen de Usuarios del Bot
        </Typography>
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(5, 1fr)' },
          gap: { xs: 1, sm: 2 },
          mt: 2
        }}>
          <Chip 
            label={`Total: ${users.length}`} 
            color="primary" 
            variant="outlined"
            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
          />
          <Chip 
            label={`Activos: ${users.filter(u => u.activo).length}`} 
            color="success" 
            variant="outlined"
            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
          />
          <Chip 
            label={`Inactivos: ${users.filter(u => !u.activo).length}`} 
            color="warning" 
            variant="outlined"
            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
          />
          <Chip 
            label={`Planes: ${users.filter(u => u.tipo_activacion === 'plan').length}`} 
            color="info" 
            variant="outlined"
            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
          />
          <Chip 
            label={`Créditos: ${users.filter(u => u.tipo_activacion === 'credits').length}`} 
            color="secondary" 
            variant="outlined"
            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
          />
        </Box>
        
        {/* Información adicional */}
        <Box mt={2}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            <strong>Instrucciones:</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            • <strong>Click en el estado</strong> para activar/desactivar usuarios
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            • <strong>Icono de ojo</strong> para ver detalles completos del usuario
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            • <strong>Icono de historial</strong> para ver historial de compras
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            • <strong>Icono de editar</strong> para modificar informacion
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            • <strong>Icono de calendario</strong> para renovar plan mensual
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            • <strong>Icono de activar/desactivar</strong> para cambiar estado
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            • <strong>Icono de eliminar</strong> para remover usuarios
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            • <strong>Boton "Crear Usuario Bot Manual"</strong> para crear usuarios desde cero
          </Typography>
        </Box>
        
        {/* Alertas de Planes */}
        {(() => {
          const planesExpirados = users.filter(u => {
            if (u.tipo_activacion === 'plan' && u.fecha_expiracion) {
              const expiracion = new Date(u.fecha_expiracion);
              const ahora = new Date();
              return ahora > expiracion;
            }
            return false;
          });
          
          const planesAgotados = users.filter(u => {
            if (u.tipo_activacion === 'plan' && u.plan_activo) {
              const planInfo = {
                basico: 10, vip: 20, doxer: 30, hacker: 999999
              };
              const limite = planInfo[u.plan_activo as keyof typeof planInfo];
              return (u.consultas_usadas || 0) >= limite;
            }
            return false;
          });
          
          return (
            <Box mt={2}>
              {planesExpirados.length > 0 && (
                <Alert severity="error" sx={{ mb: 1 }}>
                  ⚠️ <strong>{planesExpirados.length} plan(es) expirado(s)</strong> - Requieren renovación inmediata
                </Alert>
              )}
              {planesAgotados.length > 0 && (
                <Alert severity="warning" sx={{ mb: 1 }}>
                  ⚠️ <strong>{planesAgotados.length} plan(es) agotado(s)</strong> - Límite mensual alcanzado
                </Alert>
              )}
            </Box>
          );
        })()}
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper>
        <TableContainer sx={{ 
          maxWidth: '100%',
          overflowX: 'auto'
        }}>
          <Table sx={{ 
            minWidth: { xs: 800, sm: 1000, md: 1200 },
            '& .MuiTableCell-root': {
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              padding: { xs: '8px 4px', sm: '16px' }
            }
          }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ 
                  minWidth: { xs: 40, sm: 60 },
                  display: { xs: 'none', sm: 'table-cell' }
                }}><strong>ID</strong></TableCell>
                <TableCell sx={{ 
                  minWidth: { xs: 80, sm: 100 },
                  display: { xs: 'none', md: 'table-cell' }
                }}><strong>User ID</strong></TableCell>
                <TableCell sx={{ minWidth: { xs: 100, sm: 120 } }}><strong>Username</strong></TableCell>
                <TableCell sx={{ 
                  minWidth: { xs: 80, sm: 100 },
                  display: { xs: 'none', sm: 'table-cell' }
                }}><strong>Nombre</strong></TableCell>
                <TableCell sx={{ 
                  minWidth: { xs: 80, sm: 100 },
                  display: { xs: 'none', md: 'table-cell' }
                }}><strong>Tipo</strong></TableCell>
                <TableCell sx={{ minWidth: { xs: 80, sm: 100 } }}><strong>Estado</strong></TableCell>
                <TableCell sx={{ minWidth: { xs: 120, sm: 140 } }}><strong>Plan/Estado</strong></TableCell>
                <TableCell sx={{ 
                  minWidth: { xs: 100, sm: 120 },
                  display: { xs: 'none', lg: 'table-cell' }
                }}><strong>Fecha Registro</strong></TableCell>
                <TableCell sx={{ 
                  minWidth: { xs: 60, sm: 80 },
                  display: { xs: 'none', sm: 'table-cell' }
                }}><strong>Nivel</strong></TableCell>
                <TableCell sx={{ minWidth: { xs: 200, sm: 250 } }}><strong>Acciones</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id} hover>
                  <TableCell sx={{ 
                    display: { xs: 'none', sm: 'table-cell' }
                  }}>{user.id}</TableCell>
                  <TableCell sx={{ 
                    display: { xs: 'none', md: 'table-cell' }
                  }}>
                    <Chip 
                      label={user.user_id || 'N/A'} 
                      size="small" 
                      variant="outlined"
                      icon={<Person />}
                    />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Telegram sx={{ fontSize: 16, color: '#1976D2', mr: 1 }} />
                      {user.username || 'N/A'}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ 
                    display: { xs: 'none', sm: 'table-cell' }
                  }}>{user.nombre || 'N/A'}</TableCell>
                  <TableCell sx={{ 
                    display: { xs: 'none', md: 'table-cell' }
                  }}>
                    <Chip 
                      label={user.tipo || 'telegram_bot'} 
                      size="small" 
                      color="primary"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={user.activo ? 'Activo' : 'Inactivo'}
                      color={user.activo ? 'success' : 'warning'}
                      icon={user.activo ? <CheckCircle /> : <Cancel />}
                      sx={{ 
                        cursor: 'pointer',
                        '&:hover': {
                          opacity: 0.8,
                          transform: 'scale(1.05)'
                        }
                      }}
                      onClick={() => handleToggleActive(user.id, user.activo)}
                    />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" flexDirection="column" gap={1}>
                      {/* Estado del Plan */}
                      {(() => {
                        const planStatus = getPlanStatus(user);
                        return (
                          <Chip
                            label={planStatus.text}
                            color={planStatus.color}
                            size="small"
                            variant={planStatus.status === 'activo' ? 'filled' : 'outlined'}
                          />
                        );
                      })()}
                      
                      {/* Fechas del Plan */}
                      {user.tipo_activacion === 'plan' && user.fecha_expiracion && (
                        <Typography variant="caption" color="text.secondary">
                          Expira: {formatDate(user.fecha_expiracion)}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ 
                    display: { xs: 'none', lg: 'table-cell' }
                  }}>
                    <Box display="flex" alignItems="center">
                      <CalendarToday sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                      {formatDate(user.fecha_registro)}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ 
                    display: { xs: 'none', sm: 'table-cell' }
                  }}>
                    <Chip 
                      label={getNivelAccesoLabel(user.nivelAccesoId)} 
                      size="small" 
                      color="secondary"
                      icon={<Security />}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ 
                      display: 'flex', 
                      gap: { xs: 0.5, sm: 1 },
                      flexWrap: 'wrap',
                      justifyContent: { xs: 'center', sm: 'flex-start' }
                    }}>
                      {/* Botón de Detalles */}
                      <Tooltip title="Ver detalles del usuario">
                        <IconButton 
                          size="small" 
                          onClick={() => handleViewDetails(user)}
                          color="info"
                          sx={{
                            fontSize: { xs: '1rem', sm: '1.25rem' },
                            '&:hover': {
                              backgroundColor: '#2196f3',
                              color: 'white'
                            }
                          }}
                        >
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      
                      {/* Botón de Historial */}
                      <Tooltip title="Ver historial de compras">
                        <IconButton 
                          size="small" 
                          onClick={() => handleViewHistory(user)}
                          color="secondary"
                          sx={{
                            fontSize: { xs: '1rem', sm: '1.25rem' },
                            '&:hover': {
                              backgroundColor: '#9c27b0',
                              color: 'white'
                            }
                          }}
                        >
                          <History />
                        </IconButton>
                      </Tooltip>
                      
                      <Tooltip title="Editar usuario">
                        <IconButton 
                          size="small" 
                          onClick={() => handleEditUser(user)}
                          color="primary"
                          sx={{
                            fontSize: { xs: '1rem', sm: '1.25rem' }
                          }}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      
                      {/* Botón de Renovación */}
                      {user.tipo_activacion === 'plan' && user.plan_activo && (
                        <Tooltip title="Renovar plan mensual">
                          <IconButton 
                            size="small" 
                            onClick={() => handleRenewal(user)}
                            color="success"
                            sx={{
                              fontSize: { xs: '1rem', sm: '1.25rem' },
                              '&:hover': {
                                backgroundColor: '#4caf50',
                                color: 'white'
                              }
                            }}
                          >
                            <CalendarToday />
                          </IconButton>
                        </Tooltip>
                      )}
                      
                      <Tooltip title={user.activo ? 'Desactivar usuario' : 'Activar usuario'}>
                        <IconButton 
                          size="small" 
                          onClick={() => handleToggleActive(user.id, user.activo)}
                          color={user.activo ? 'warning' : 'success'}
                          sx={{
                            fontSize: { xs: '1rem', sm: '1.25rem' },
                            '&:hover': {
                              backgroundColor: user.activo ? '#ff9800' : '#4caf50',
                              color: 'white'
                            }
                          }}
                        >
                          {user.activo ? <Cancel /> : <CheckCircle />}
                        </IconButton>
                      </Tooltip>
                      
                      <Tooltip title="Eliminar usuario">
                        <IconButton 
                          size="small" 
                          onClick={() => handleDeleteUser(user.id)}
                          color="error"
                          sx={{
                            fontSize: { xs: '1rem', sm: '1.25rem' }
                          }}
                        >
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Dialog para editar usuario */}
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Editar Usuario del Bot</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Nombre"
              value={editForm.nombre}
              onChange={(e) => setEditForm({ ...editForm, nombre: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Nivel de Acceso"
              type="number"
              value={editForm.nivelAccesoId}
              onChange={(e) => setEditForm({ ...editForm, nivelAccesoId: parseInt(e.target.value) })}
              sx={{ mb: 2 }}
              inputProps={{ min: 1, max: 5 }}
            />
            <Box display="flex" alignItems="center" gap={1}>
              <Typography>Estado:</Typography>
              <Chip
                label={editForm.activo ? 'Activo' : 'Inactivo'}
                color={editForm.activo ? 'success' : 'warning'}
                onClick={() => setEditForm({ ...editForm, activo: !editForm.activo })}
                sx={{ cursor: 'pointer' }}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Cancelar</Button>
          <Button onClick={handleSaveEdit} variant="contained" color="primary">
            Guardar
          </Button>
        </DialogActions>
              </Dialog>

        {/* Diálogo de Activación */}
        <Dialog open={activationDialog} onClose={() => setActivationDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            Activar Usuario: {selectedUserForActivation?.username}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Selecciona el tipo de activación:
              </Typography>
              
              {/* Opción Plan */}
              <FormControlLabel
                control={
                  <Radio
                    checked={activationType === 'plan'}
                    onChange={() => setActivationType('plan')}
                    value="plan"
                  />
                }
                label="Plan por tiempo (30 dias)"
              />
              
              {/* Opción Créditos */}
              <FormControlLabel
                control={
                  <Radio
                    checked={activationType === 'credits'}
                    onChange={() => setActivationType('credits')}
                    value="credits"
                  />
                }
                label="Creditos por consultas (Mistral Coins)"
              />
            </Box>

            {/* Selección de Plan */}
            {activationType === 'plan' && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Selecciona el plan:
                </Typography>
                <FormControl fullWidth>
                  <Select
                    value={selectedPlan}
                    onChange={(e) => setSelectedPlan(e.target.value)}
                    displayEmpty
                  >
                    <MenuItem value="" disabled>Selecciona un plan</MenuItem>
                    <MenuItem value="basico">🟢 BÁSICO - S/. 25.00 (10 comandos/mes)</MenuItem>
                    <MenuItem value="vip">🟡 VIP - S/. 50.00 (20 comandos/mes)</MenuItem>
                    <MenuItem value="doxer">🟠 DOXER - S/. 75.00 (30 comandos/mes)</MenuItem>
                    <MenuItem value="hacker">🔴 HACKER - S/. 100.00 (todos los comandos)</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            )}

            {/* Selección de Créditos */}
            {activationType === 'credits' && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Selecciona el paquete de créditos:
                </Typography>
                <FormControl fullWidth>
                  <Select
                    value={selectedCredits}
                    onChange={(e) => setSelectedCredits(e.target.value)}
                    displayEmpty
                  >
                    <MenuItem value="" disabled>Selecciona un paquete</MenuItem>
                                          <MenuItem value="480">S/. 20.00 = 480 Mistral Coins (60 consultas)</MenuItem>
                      <MenuItem value="960">S/. 40.00 = 960 Mistral Coins (120 consultas)</MenuItem>
                      <MenuItem value="960">S/. 40.00 = 960 Mistral Coins (120 consultas)</MenuItem>
                      <MenuItem value="1440">S/. 60.00 = 1,440 Mistral Coins (180 consultas)</MenuItem>
                      <MenuItem value="1920">S/. 80.00 = 1,920 Mistral Coins (240 consultas)</MenuItem>
                      <MenuItem value="2400">S/. 100.00 = 2,400 Mistral Coins (300 consultas)</MenuItem>
                  </Select>
                </FormControl>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Cada consulta cuesta 8 Mistral Coins
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setActivationDialog(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleActivateUser}
              variant="contained"
              disabled={!activationType || (activationType === 'plan' && !selectedPlan) || (activationType === 'credits' && !selectedCredits)}
            >
              Activar Usuario
            </Button>
          </DialogActions>
        </Dialog>

        {/* Diálogo de Detalles del Usuario */}
        <Dialog open={detailsDialog} onClose={() => setDetailsDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            Detalles del Usuario: {selectedUserForDetails?.username}
          </DialogTitle>
          <DialogContent>
            {selectedUserForDetails && (
              <Box sx={{ pt: 2 }}>
                          <Typography variant="h6" gutterBottom>
            Informacion General
          </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">ID:</Typography>
                    <Typography variant="body1">{selectedUserForDetails.id}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">User ID Telegram:</Typography>
                    <Typography variant="body1">{selectedUserForDetails.user_id || 'N/A'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Username:</Typography>
                    <Typography variant="body1">@{selectedUserForDetails.username || 'N/A'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Nombre:</Typography>
                    <Typography variant="body1">{selectedUserForDetails.nombre || 'N/A'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Tipo:</Typography>
                    <Typography variant="body1">{selectedUserForDetails.tipo || 'telegram_bot'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Estado:</Typography>
                    <Chip
                      label={selectedUserForDetails.activo ? 'Activo' : 'Inactivo'}
                      color={selectedUserForDetails.activo ? 'success' : 'warning'}
                      size="small"
                    />
                  </Box>
                </Box>

                          <Typography variant="h6" gutterBottom>
            Estado del Plan
          </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Tipo de Activación:</Typography>
                    <Typography variant="body1">
                      {selectedUserForDetails.tipo_activacion === 'plan' ? 'Plan por tiempo' : 
                       selectedUserForDetails.tipo_activacion === 'credits' ? 'Creditos' : 'N/A'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Plan Activo:</Typography>
                    <Typography variant="body1">
                      {selectedUserForDetails.plan_activo ? selectedUserForDetails.plan_activo.toUpperCase() : 'N/A'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Créditos Disponibles:</Typography>
                    <Typography variant="body1">
                      {selectedUserForDetails.creditos_disponibles || 0} Mistral Coins
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Consultas Usadas:</Typography>
                    <Typography variant="body1">
                      {selectedUserForDetails.consultas_usadas || 0}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Fecha de Activación:</Typography>
                    <Typography variant="body1">
                      {selectedUserForDetails.fecha_registro ? formatDate(selectedUserForDetails.fecha_registro) : 'N/A'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Fecha de Expiración:</Typography>
                    <Typography variant="body1">
                      {selectedUserForDetails.fechaExpiracion ? formatDate(selectedUserForDetails.fechaExpiracion) : 'N/A'}
                    </Typography>
                  </Box>
                </Box>

                          <Typography variant="h6" gutterBottom>
            Limites del Plan
          </Typography>
                {selectedUserForDetails.tipo_activacion === 'plan' && selectedUserForDetails.plan_activo && (
                  <Box>
                    {(() => {
                      const planInfo = {
                        basico: { nombre: 'BÁSICO', comandos: 10, precio: 'S/. 25.00' },
                        vip: { nombre: 'VIP', comandos: 20, precio: 'S/. 50.00' },
                        doxer: { nombre: 'DOXER', comandos: 30, precio: 'S/. 75.00' },
                        hacker: { nombre: 'HACKER', comandos: '∞', precio: 'S/. 100.00' }
                      };
                      const plan = planInfo[selectedUserForDetails.plan_activo as keyof typeof planInfo];
                      const consultasUsadas = selectedUserForDetails.consultas_usadas || 0;
                      const limite = plan.comandos === '∞' ? 999999 : plan.comandos;
                      const porcentaje = plan.comandos === '∞' ? 0 : (consultasUsadas / limite) * 100;
                      
                      return (
                        <Box>
                          <Typography variant="body1" gutterBottom>
                            <strong>{plan.nombre}</strong> - {plan.precio}/mes
                          </Typography>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Comandos: {consultasUsadas}/{limite} ({porcentaje.toFixed(1)}%)
                          </Typography>
                          <Box sx={{ width: '100%', bgcolor: 'grey.200', borderRadius: 1, overflow: 'hidden' }}>
                            <Box
                              sx={{
                                width: `${Math.min(porcentaje, 100)}%`,
                                height: 8,
                                bgcolor: porcentaje > 80 ? 'error.main' : porcentaje > 60 ? 'warning.main' : 'success.main'
                              }}
                            />
                          </Box>
                        </Box>
                      );
                    })()}
                  </Box>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDetailsDialog(false)}>Cerrar</Button>
          </DialogActions>
        </Dialog>

        {/* Diálogo de Historial del Usuario */}
        <Dialog open={historyDialog} onClose={() => setHistoryDialog(false)} maxWidth="lg" fullWidth>
          <DialogTitle>
            Historial de Compras: {selectedUserForHistory?.username}
          </DialogTitle>
          <DialogContent>
            {selectedUserForHistory && (
              <Box sx={{ pt: 2 }}>
                {/* Buscador */}
                <Box sx={{ mb: 3 }}>
                  <TextField
                    fullWidth
                    label="🔍 Buscar en historial..."
                    value={historySearchTerm}
                    onChange={(e) => setHistorySearchTerm(e.target.value)}
                    placeholder="Buscar por ID, tipo, descripción..."
                    variant="outlined"
                    size="small"
                  />
                </Box>

                {/* Historial */}
                {historyLoading ? (
                  <Box display="flex" justifyContent="center" p={3}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Box>
                              <Typography variant="h6" gutterBottom>
            Transacciones ({userHistory.length})
          </Typography>
                    
                    {userHistory.length === 0 ? (
                      <Alert severity="info">
                        No hay historial disponible para este usuario.
                      </Alert>
                    ) : (
                      <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell><strong>ID</strong></TableCell>
                              <TableCell><strong>Fecha</strong></TableCell>
                              <TableCell><strong>Tipo</strong></TableCell>
                              <TableCell><strong>Descripción</strong></TableCell>
                              <TableCell><strong>Monto</strong></TableCell>
                              <TableCell><strong>Estado</strong></TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {userHistory
                              .filter(item => 
                                item.id.toString().includes(historySearchTerm) ||
                                item.tipo.toLowerCase().includes(historySearchTerm.toLowerCase()) ||
                                item.descripcion.toLowerCase().includes(historySearchTerm.toLowerCase())
                              )
                              .map((item) => (
                                <TableRow key={item.id} hover>
                                  <TableCell>{item.id}</TableCell>
                                  <TableCell>{formatDate(item.fecha)}</TableCell>
                                  <TableCell>
                                    <Chip
                                      label={item.tipo}
                                      color={item.tipo === 'plan' ? 'primary' : 'secondary'}
                                      size="small"
                                    />
                                  </TableCell>
                                  <TableCell>{item.descripcion}</TableCell>
                                  <TableCell>
                                    <Typography variant="body2" color="success.main">
                                      S/. {item.monto.toFixed(2)}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>
                                    <Chip
                                      label={item.estado}
                                      color={item.estado === 'completado' ? 'success' : 'warning'}
                                      size="small"
                                    />
                                  </TableCell>
                                </TableRow>
                              ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    )}
                  </Box>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setHistoryDialog(false)}>Cerrar</Button>
          </DialogActions>
        </Dialog>

        {/* Diálogo de Crear Usuario Bot */}
        <Dialog open={createDialog} onClose={() => setCreateDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            Crear Usuario Bot Manualmente
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Completa la informacion del usuario que deseas crear. El usuario se creara INACTIVO y deberas activarlo manualmente.
                </Typography>
              
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
                <TextField
                  fullWidth
                  label="Username (sin @)"
                  value={createForm.username}
                  onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                  placeholder="ejemplo: usuario123"
                  variant="outlined"
                  size="small"
                  required
                />
                <TextField
                  fullWidth
                  label="Nombre Completo"
                  value={createForm.nombre}
                  onChange={(e) => setCreateForm({ ...createForm, nombre: e.target.value })}
                  placeholder="ejemplo: Juan Pérez"
                  variant="outlined"
                  size="small"
                  required
                />
              </Box>
              
              <TextField
                fullWidth
                label="User ID de Telegram (opcional)"
                value={createForm.user_id}
                onChange={(e) => setCreateForm({ ...createForm, user_id: e.target.value })}
                placeholder="ejemplo: 123456789"
                variant="outlined"
                size="small"
                sx={{ mb: 3 }}
                helperText="Deja vacio si no conoces el User ID del usuario"
              />
              
                        <Typography variant="h6" gutterBottom>
            Configuracion de Activacion
          </Typography>
              
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Tipo de Activación</InputLabel>
                  <Select
                    value={createForm.tipo_activacion}
                    onChange={(e) => setCreateForm({ 
                      ...createForm, 
                      tipo_activacion: e.target.value as 'plan' | 'credits',
                      plan_activo: e.target.value === 'plan' ? 'basico' : undefined,
                      creditos_disponibles: e.target.value === 'credits' ? 480 : 0
                    })}
                    label="Tipo de Activación"
                  >
                    <MenuItem value="plan">Plan por Tiempo</MenuItem>
                    <MenuItem value="credits">Paquete de Creditos</MenuItem>
                  </Select>
                </FormControl>
                
                {createForm.tipo_activacion === 'plan' ? (
                  <FormControl fullWidth size="small">
                    <InputLabel>Plan</InputLabel>
                    <Select
                      value={createForm.plan_activo}
                      onChange={(e) => setCreateForm({ 
                        ...createForm, 
                        plan_activo: e.target.value as 'basico' | 'vip' | 'doxer' | 'hacker'
                      })}
                      label="Plan"
                    >
                      <MenuItem value="basico">BÁSICO - S/. 25.00 (10 comandos)</MenuItem>
                      <MenuItem value="vip">VIP - S/. 50.00 (20 comandos)</MenuItem>
                      <MenuItem value="doxer">DOXER - S/. 75.00 (30 comandos)</MenuItem>
                      <MenuItem value="hacker">HACKER - S/. 100.00 (Ilimitado)</MenuItem>
                    </Select>
                  </FormControl>
                ) : (
                  <FormControl fullWidth size="small">
                    <InputLabel>Paquete de Créditos</InputLabel>
                    <Select
                      value={createForm.creditos_disponibles}
                      onChange={(e) => setCreateForm({ 
                        ...createForm, 
                        creditos_disponibles: parseInt(e.target.value)
                      })}
                      label="Paquete de Créditos"
                    >
                      <MenuItem value={480}>480 Mistral Coins - S/. 20.00 (60 consultas)</MenuItem>
                      <MenuItem value={960}>960 Mistral Coins - S/. 40.00 (120 consultas)</MenuItem>
                      <MenuItem value={1440}>1440 Mistral Coins - S/. 60.00 (180 consultas)</MenuItem>
                      <MenuItem value={1920}>1920 Mistral Coins - S/. 80.00 (240 consultas)</MenuItem>
                    </Select>
                  </FormControl>
                )}
              </Box>
              
              <Alert severity="info" sx={{ mb: 2 }}>
                <strong>Nota:</strong> El usuario se creará con contraseña temporal y estará INACTIVO por defecto. 
                Deberás activarlo manualmente después de la creación.
              </Alert>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => {
              resetCreateForm();
              setCreateDialog(false);
            }}>
              Cancelar
            </Button>
            <Button 
              onClick={handleCreateUser}
              variant="contained"
              color="primary"
              disabled={!createForm.username || !createForm.nombre}
            >
              Crear Usuario
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  };

export default BotUserList;
