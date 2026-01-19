import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import TelegramIcon from '@mui/icons-material/Telegram';

type TopNavbarProps = {
    onHome?: () => void;
    onNosotros?: () => void;
    onConsultas?: () => void;
    telegramUrl?: string;
    onIngresarClick?: () => void;
    onMapaClick?: () => void;
};

const TopNavbar: React.FC<TopNavbarProps> = ({ onHome, onNosotros, onConsultas, onIngresarClick, telegramUrl, onMapaClick }) => {
    return (
        <AppBar
            position="fixed"
            elevation={0}
            sx={{
                background: 'rgba(0,0,0,0.35)',
                backdropFilter: 'blur(6px)',
                borderBottom: '1px solid rgba(0,255,120,0.18)'
            }}
        >
            <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography
                    variant="h6"
                    sx={{
                        fontWeight: 900,
                        letterSpacing: '.08em',
                        textTransform: 'uppercase',
                        background: 'linear-gradient(90deg, #e6fff2 0%, #00ff9d 40%, #00e0ff 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        cursor: onMapaClick ? 'pointer' : 'default'
                    }}
                    onClick={onMapaClick}
                    role={onMapaClick ? 'button' : undefined}
                    title={onMapaClick ? 'Abrir mapa en tiempo real' : undefined}
                >
                    MISTRAL
                </Typography>
                <Box sx={{ display: 'flex', gap: { xs: 1, md: 2 } }}>
                    <Button
                      size="small"
                      onClick={onHome}
                      sx={{ color:'#001a0d', backgroundColor:'#00ff88', '&:hover':{ backgroundColor:'#00e67a' }, fontWeight:700 }}
                    >
                      Home
                    </Button>
                    <Button
                      size="small"
                      onClick={onNosotros}
                      sx={{ color:'#001a0d', backgroundColor:'#00ff88', '&:hover':{ backgroundColor:'#00e67a' }, fontWeight:700 }}
                    >
                      Nosotros
                    </Button>
                    {telegramUrl ? (
                        <Button
                            size="small"
                            href={telegramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ backgroundColor:'#00ff88', color:'#001a0d', '&:hover':{ backgroundColor:'#00e67a' }, fontWeight:700 }}
                        >
                            Consultas
                        </Button>
                    ) : (
                        <Button size="small" onClick={onConsultas} sx={{ backgroundColor:'#00ff88', color:'#001a0d', '&:hover':{ backgroundColor:'#00e67a' }, fontWeight:700 }}>Consultas</Button>
                    )}
                    <Button
                        size="small"
                        onClick={onIngresarClick}
                        sx={{
                            color: '#00331a',
                            backgroundColor: '#00ff88',
                            '&:hover': { backgroundColor: '#00e67a' },
                            fontWeight: 700
                        }}
                    >
                        Ingresar
                    </Button>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default TopNavbar;


