import React from 'react';
import { Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Divider } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import PaymentIcon from '@mui/icons-material/Payment';
import TerminalIcon from '@mui/icons-material/Terminal';
import BarChartIcon from '@mui/icons-material/BarChart';
import LogoutIcon from '@mui/icons-material/Logout';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

const drawerWidth = 220;

const Sidebar: React.FC<{ onNavigate: (section: string) => void }> = ({ onNavigate }) => {
    const [openSoporte, setOpenSoporte] = useState(false);
    return (
        <Drawer
            variant="permanent"
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' },
            }}
        >
            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <img src="/logo-mistral.png" alt="VIGILIA" style={{ width: 120, marginBottom: 8, marginLeft: 0 }} />
                <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: 1, color: '#1976D2', ml: 0 }}>VIGILIA</Typography>
            </Box>
            <Divider />
            <List>
                <ListItemButton onClick={() => onNavigate('dashboard')}>
                    <ListItemIcon><DashboardIcon /></ListItemIcon>
                    <ListItemText primary="Dashboard" />
                </ListItemButton>
                <ListItemButton onClick={() => onNavigate('usuarios')}>
                    <ListItemIcon><PeopleIcon /></ListItemIcon>
                    <ListItemText primary="Usuarios" />
                </ListItemButton>
                <ListItemButton onClick={() => onNavigate('pagos')}>
                    <ListItemIcon><PaymentIcon /></ListItemIcon>
                    <ListItemText primary="Pagos" />
                </ListItemButton>
                <ListItemButton onClick={() => onNavigate('comandos')}>
                    <ListItemIcon><TerminalIcon /></ListItemIcon>
                    <ListItemText primary="Comandos" />
                </ListItemButton>
                <ListItemButton onClick={() => onNavigate('estadisticas')}>
                    <ListItemIcon><BarChartIcon /></ListItemIcon>
                    <ListItemText primary="Estadísticas" />
                </ListItemButton>
            </List>
            <Box sx={{ mt: 'auto', p: 2 }}>
                <Button
                    variant="contained"
                    startIcon={<SupportAgentIcon />}
                    endIcon={<ChevronRightIcon />}
                    sx={{ bgcolor: '#1976D2', color: 'white', borderRadius: 3, textTransform: 'none', width: '100%', justifyContent: 'flex-start', mb: 1, pl: 2 }}
                    onClick={() => setOpenSoporte(true)}
                >
                    Soporte
                </Button>
                <Dialog open={openSoporte} onClose={() => setOpenSoporte(false)}>
                    <DialogTitle>Soporte</DialogTitle>
                    <DialogContent>
                        <Typography>¿Cómo deseas contactar soporte?</Typography>
                        <Button
                            variant="outlined"
                            color="success"
                            fullWidth
                            sx={{ my: 1, justifyContent: 'flex-start' }}
                            startIcon={<img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" alt="WhatsApp" style={{ width: 24 }} />}
                            onClick={() => window.open('https://wa.me/51999999999', '_blank')}
                        >
                            WhatsApp
                        </Button>
                        <Button
                            variant="outlined"
                            color="primary"
                            fullWidth
                            sx={{ my: 1, justifyContent: 'flex-start' }}
                            startIcon={<img src="https://upload.wikimedia.org/wikipedia/commons/4/4e/Mail_%28iOS%29.svg" alt="Email" style={{ width: 24 }} />}
                            onClick={() => window.open('mailto:soporte@vigilia.com', '_blank')}
                        >
                            Email
                        </Button>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setOpenSoporte(false)} color="secondary">Cerrar</Button>
                    </DialogActions>
                </Dialog>
                <Typography variant="caption" sx={{ display: 'block', mt: 2, color: '#888', textAlign: 'left' }}>
                    v1.0.0
                </Typography>
            </Box>
            <Divider />
            <List>
                <ListItemButton onClick={() => onNavigate('logout')}>
                    <ListItemIcon><LogoutIcon /></ListItemIcon>
                    <ListItemText primary="Cerrar sesión" />
                </ListItemButton>
            </List>
        </Drawer>
    );
};

export default Sidebar; 