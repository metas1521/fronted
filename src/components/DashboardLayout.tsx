import React from 'react';
import { Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, AppBar, Toolbar, Typography, IconButton, Avatar, ListSubheader, Collapse, Divider, Button } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import LogoutIcon from '@mui/icons-material/Logout';
import DriveEtaIcon from '@mui/icons-material/DriveEta';
import BadgeIcon from '@mui/icons-material/Badge';
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import DescriptionIcon from '@mui/icons-material/Description';
import InsertChartIcon from '@mui/icons-material/InsertChart';
import SchoolIcon from '@mui/icons-material/School';
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone';
import GroupIcon from '@mui/icons-material/Group';
import GavelIcon from '@mui/icons-material/Gavel';
import FlightIcon from '@mui/icons-material/Flight';
import AppsIcon from '@mui/icons-material/Apps';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const drawerWidth = 220;

const DashboardLayout: React.FC<{
  title?: string;
  onLogout?: () => void;
  onOpenPanel?: (group: string, item: string) => void;
  onMobileProClick?: () => void;
  children: React.ReactNode;
}> = ({ title = 'Dashboard', onLogout, onOpenPanel, onMobileProClick, children }) => {
  const [open, setOpen] = React.useState<Record<string, boolean>>({});
  const toggle = (key: string) => setOpen((s) => ({ ...s, [key]: !s[key] }));

  const menu = [
    { key: 'billetera', label: 'Mi Billetera', icon: <AccountBalanceWalletIcon /> },
    { key: 'compras', label: 'Mis Compras', icon: <ShoppingCartIcon /> },
    { key: 'consultas', label: 'Mis Consultas', icon: <DescriptionIcon /> },
  ];

  const apps = [
    { key: 'vehiculos', label: 'VEHÍCULOS', icon: <DriveEtaIcon /> },
    { key: 'reniec', label: 'RENIEC', icon: <BadgeIcon /> },
    { key: 'sunarp', label: 'SUNARP', icon: <AccountBoxIcon /> },
    { key: 'sunat', label: 'SUNAT', icon: <DescriptionIcon /> },
    { key: 'financiero', label: 'FINANCIERO', icon: <InsertChartIcon /> },
    { key: 'estudios', label: 'ESTUDIOS', icon: <SchoolIcon /> },
    { key: 'telefonia', label: 'TELEFONIA', icon: <PhoneIphoneIcon /> },
    { key: 'familiares', label: 'FAMILIARES', icon: <GroupIcon /> },
    { key: 'certificados', label: 'CERTIFICADOS', icon: <DescriptionIcon /> },
    { key: 'delitos', label: 'DELITOS', icon: <GavelIcon /> },
  ];

  const subItems: Record<string, string[]> = {
    vehiculos: [
      'Boleta Informativa SUNARP',
      'Tarjeta de Identificación Vehicular',
      'Papeletas SAT',
      'Licencia Virtual',
      'Placa SUNARP PDF',
      'Sanciones MTC',
    ],
    reniec: [
      'RENIEC',
      'C4 RENIEC',
      'DNI VIRTUAL FISICO',
      'NOMBRES',
      'REPORTE GENERAL',
    ],
    sunarp: [
      'SUNARP GENERAL',
    ],
    sunat: [
      'CONSULTA RUC EMPRESA',
    ],
    financiero: [
      'REPORTE DEUDAS',
      'CONSULTA TRABAJOS',
      'CONSULTA TRABAJADORES DE EMPRESAS',
      'DEUDAS INFOCORP',
    ],
    estudios: [
      'CONSTANCIA DE NOTAS – CERTIFICADO DE ESTUDIOS',
      'SUNEDU',
      'CARNET UNIVERSITARIO',
    ],
    telefonia: [
      'TELÉFONOS GENERAL OPERADORAS',
      'OSIPTEL',
      'TELEFONIA BASE',
      'TELEFONIA PLANES',
    ],
    familiares: [
      'FAMILIARES',
    ],
    certificados: [
      'CERTIFICADO DE ANTECEDENTES',
    ],
    delitos: [
      'DENUNCIAS POLICIALES',
      'DENUNCIAS FISCALES MPFN',
      'REQUISITORIAS',
      'REQUISITORIA VEHICULAR',
    ],
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'transparent', position:'relative' }}>
      {/* Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box', bgcolor: '#0e1621', color: '#e6eef7', borderRight: 0 }
        }}
      >
        <Toolbar sx={{ bgcolor: '#0a111a', color: '#90caf9', fontWeight: 800 }}>MISTRAL</Toolbar>
        <List subheader={<ListSubheader disableSticky sx={{ bgcolor: 'transparent', color: '#7f92a8', fontWeight: 800, letterSpacing: '.08em' }}>MENÚ</ListSubheader>}>
          {menu.map((m) => (
            <ListItemButton key={m.key} onClick={() => onOpenPanel && onOpenPanel('menu', m.label)} sx={{ '&.MuiButtonBase-root:hover': { bgcolor: 'rgba(255,255,255,.06)' } }}>
              <ListItemIcon sx={{ color: '#9fb3c8' }}>{m.icon}</ListItemIcon>
              <ListItemText primary={m.label} />
            </ListItemButton>
          ))}
        </List>
        <Divider sx={{ borderColor: 'rgba(255,255,255,.06)', my: 1 }} />
        <List subheader={<ListSubheader disableSticky sx={{ bgcolor: 'transparent', color: '#7f92a8', fontWeight: 800, letterSpacing: '.08em' }}>APPS</ListSubheader>}>
          {apps.map((a) => (
            <Box key={a.key}>
              <ListItemButton onClick={() => toggle(a.key)} sx={{ '&.MuiButtonBase-root:hover': { bgcolor: 'rgba(255,255,255,.06)' } }}>
                <ListItemIcon sx={{ color: '#9fb3c8' }}>{a.icon}</ListItemIcon>
                <ListItemText primary={a.label} />
                {open[a.key] ? <ExpandMoreIcon sx={{ color: '#9fb3c8' }} /> : <ChevronRightIcon sx={{ color: '#9fb3c8' }} />}
              </ListItemButton>
              <Collapse in={!!open[a.key]} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {(subItems[a.key] || []).map((label) => (
                    <ListItemButton key={label} sx={{ pl: 6, opacity: .9 }} onClick={() => (onOpenPanel ? onOpenPanel(a.key, label) : alert(label))}>
                      <ListItemText primary={label} />
                    </ListItemButton>
                  ))}
                </List>
              </Collapse>
            </Box>
          ))}
        </List>
      </Drawer>

      {/* Main */}
      <Box component="main" sx={{ flexGrow: 1, position:'relative', bgcolor: 'transparent' }}>
        <AppBar position="sticky" elevation={0} sx={{ bgcolor: '#ffffff', color: '#0b1a26', borderBottom: '1px solid #eef0f4' }}>
          <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box sx={{ display:'flex', alignItems:'center', gap: 2 }}>
              {title ? (
                <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>{title}</Typography>
              ) : null}
              <Button size="small" variant="contained" onClick={onMobileProClick} sx={{ textTransform:'none', fontWeight:800 }}>Móvil Pro</Button>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ width: 32, height: 32 }}>U</Avatar>
              {onLogout && (
                <IconButton aria-label="Salir" onClick={onLogout} color="inherit"><LogoutIcon /></IconButton>
              )}
            </Box>
          </Toolbar>
        </AppBar>
        <Box sx={{ p: 3, position:'relative' }}>{children}</Box>
      </Box>
    </Box>
  );
};

export default DashboardLayout;


