import React, { useEffect, useRef, useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Alert, Avatar, Link as MuiLink, IconButton, InputAdornment, Divider, Tabs, Tab, Dialog, AppBar, Toolbar } from '@mui/material';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import CloseIcon from '@mui/icons-material/Close';
import TopNavbar from '../components/TopNavbar';
import MiniMatrix from '../components/MiniMatrix';
import axios from 'axios';
import { getApiBaseUrl, buildApiUrl } from '../config/api';

const Login: React.FC<{ onLogin: (token: string, userInfo: any) => void }> = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [openForm, setOpenForm] = useState(false);
    const [tab, setTab] = useState<'login' | 'register'>('login');
    const [aboutOpen, setAboutOpen] = useState(false);
    const [loginOpen, setLoginOpen] = useState(false);

    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regLoading, setRegLoading] = useState(false);
    const [regMsg, setRegMsg] = useState('');

    const telegramUrl = (import.meta as any).env?.VITE_TELEGRAM_URL || 'https://t.me/bmrx';
    const showLanding = false;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const apiUrl = buildApiUrl('/api/auth/login');
            console.log('🔐 [LOGIN] Intentando autenticación...');
            console.log('   🌐 URL:', apiUrl);
            
            const response = await axios.post(apiUrl, {
                username: email.trim(),
                password: password.trim()
            }, {
                timeout: 10000 // 10 segundos de timeout
            });

            if (response.data.token) {
                console.log('✅ [LOGIN] Autenticación exitosa');
                console.log('   🎯 Usuario:', response.data.user.username);
                console.log('   🏷️ Nivel:', response.data.user.nivelAcceso);
                
                // Pasar token e información del usuario
                onLogin(response.data.token, response.data.user);
            } else {
                setError('Respuesta inválida del servidor');
            }
        } catch (err: any) {
            console.error('❌ [LOGIN] Error en autenticación:', err);
            
            if (err.response) {
                // Error del servidor
                const errorMessage = err.response.data?.error || 'Error de autenticación';
                setError(errorMessage);
                console.log('   🚨 Error del servidor:', errorMessage);
            } else if (err.request) {
                // Error de conexión
                setError('No se pudo conectar con el servidor. Verifica tu conexión.');
                console.log('   🚨 Error de conexión');
            } else {
                // Error general
                setError('Error inesperado. Intenta nuevamente.');
                console.log('   🚨 Error general:', err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    // Aplicar clase al body para ocultar el fondo global y usar el de login
    useEffect(() => {
        document.body.classList.add('login-page');
        return () => { document.body.classList.remove('login-page'); };
    }, []);

    // Matrix rain en canvas (trail elegante con letras y binarios)
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId = 0;
        let fontSize = 20;
        let columns = 0;
        let yPositions: number[] = [];
        let speeds: number[] = [];
        let tails: number[] = [];

        const initColumns = () => {
            fontSize = Math.max(18, Math.min(26, Math.floor(canvas.width / 64) + 18));
            columns = Math.max(1, Math.floor(canvas.width / 16));
            yPositions = new Array(columns).fill(0).map(() => Math.random() * canvas.height);
            speeds = new Array(columns).fill(0).map(() => 1.2 + Math.random() * 2.6);
            tails = new Array(columns).fill(0).map(() => 10 + Math.floor(Math.random() * 20));
        };

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initColumns();
        };
        resize();
        window.addEventListener('resize', resize);

        const bin = '01';
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        ctx.textBaseline = 'top';

        const draw = () => {
            // Persistencia para colas (deja estelas suaves)
            ctx.fillStyle = 'rgba(0,0,0,0.055)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.font = `bold ${fontSize}px monospace`;
            for (let i = 0; i < columns; i++) {
                const x = i * fontSize;
                const headY = yPositions[i];
                const len = tails[i];

                // Dibuja la estela desde la cabeza hacia arriba
                for (let k = 0; k < len; k++) {
                    const y = headY - k * fontSize;
                    if (y < -fontSize) break;
                    const isHead = k === 0;
                    const alpha = Math.max(0, 1 - k / len);
                    ctx.shadowColor = '#00ff66';
                    ctx.shadowBlur = isHead ? 20 : 10;
                    ctx.fillStyle = isHead ? `rgba(184,255,214,0.99)` : `rgba(0,255,136,${0.4 + alpha * 0.6})`;
                    const useLetter = Math.random() > 0.7;
                    const glyph = useLetter ? letters[Math.floor(Math.random() * letters.length)] : bin[Math.floor(Math.random() * bin.length)];
                    ctx.fillText(glyph, x, y);
                }

                // Avanza la columna
                yPositions[i] += speeds[i] * fontSize * 0.09;
                if (yPositions[i] > canvas.height + len * fontSize) {
                    yPositions[i] = -Math.random() * 200; // renacimiento por arriba
                    speeds[i] = 1.2 + Math.random() * 2.6;
                    tails[i] = 10 + Math.floor(Math.random() * 20);
                }
            }

            animationId = requestAnimationFrame(draw);
        };

        draw();
        return () => { cancelAnimationFrame(animationId); window.removeEventListener('resize', resize); };
    }, []);

    const openLogin = () => setLoginOpen(true);

    const scrollTo = (id: string) => {
        try {
            if (id === 'top-home') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch {}
    };

    return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" sx={{ position: 'relative', isolation: 'isolate' }}>
            {/* Navbar superior */}
            <TopNavbar
                onIngresarClick={openLogin}
                onHome={() => scrollTo('top-home')}
                onNosotros={() => setAboutOpen(true)}
                onConsultas={() => window.open(telegramUrl, '_blank', 'noopener')}
                telegramUrl={telegramUrl}
                onMapaClick={() => window.open('https://cybermap.kaspersky.com/', '_blank', 'noopener')}
            />
            
            {/* Fondo animado estilo hacker */}
            <div className="login-hacker-bg" style={{ zIndex: -1 }}>
                <div className="login-grid"></div>
                <div className="login-scan"></div>
                <div className="login-noise"></div>
                <div className="login-glow"></div>
                {/* Radar estilizado tipo HUD */}
                <div className="login-radar" aria-hidden="true">
                    <div className="radar-wrap"><div className="radar-sweep" /></div>
                </div>
                <div className="login-vignette"></div>
                <canvas ref={canvasRef} className="login-matrix"></canvas>
            </div>

            {/* Hero inicial tipo landing */}
            {showLanding && (
            <Box id="top-home" className="landing-hero">
                <Typography variant="h3" className="hero-title">La plataforma líder en Innovación y Precisión en Información</Typography>
                <Typography variant="body1" className="hero-sub">Integración de fuentes confiables para ofrecer precisión y confiabilidad en cada consulta.</Typography>
                <Box className="cta-group">
                    <Button variant="contained" onClick={openLogin} className="cta-primary">Ingresar</Button>
                    <Button variant="outlined" onClick={()=>window.open(telegramUrl, '_blank', 'noopener')} className="cta-secondary">Contáctanos</Button>
                </Box>
            </Box>
            )}

            {/* Sección breve tipo "Servicios de Verificación y Análisis" */}
            <Box className="promo-services">
                <Typography variant="h4" sx={{ fontWeight: 900, mb: 1 }}>Servicios de Verificación y Análisis</Typography>
                <Typography variant="body1" sx={{ opacity: .92, maxWidth: '1000px', mx:'auto' }}>
                    Validamos y analizamos información desde múltiples fuentes de forma precisa y actualizada.
                </Typography>
                <Box className="cta-group">
                    <Button variant="contained" onClick={openLogin} className="cta-primary">Ingresar</Button>
                    <Button variant="outlined" onClick={()=>scrollTo('section-servicios')} className="cta-secondary">Servicios</Button>
                </Box>
            </Box>

            {/* Tira de métricas */}
            {showLanding && (
            <Box className="metrics">
                <div><span className="m-num">99%</span><span className="m-label">Consultas rápidas</span></div>
                <div><span className="m-num">95%</span><span className="m-label">Panel de control</span></div>
                <div><span className="m-num">98%</span><span className="m-label">Actualizaciones</span></div>
            </Box>
            )}

            {/* Métricas corporativas (estilo referencia) */}
            {showLanding && (
            <Box className="big-stats">
                <div className="bs-card"><span className="bs-num">+10</span><span className="bs-label">Años de experiencia</span></div>
                <div className="bs-card"><span className="bs-num">4,068+</span><span className="bs-label">Clientes</span></div>
                <div className="bs-card"><span className="bs-num">+15M</span><span className="bs-label">Consultas realizadas</span></div>
                <div className="bs-card"><span className="bs-num">13K+</span><span className="bs-label">5 Star Rating</span></div>
            </Box>
            )}

            {/* Modal: Login/Registro, se abre al pulsar Ingresar */}
            <Dialog fullWidth maxWidth="sm" open={loginOpen} onClose={()=>setLoginOpen(false)}>
                <Paper id="login-form" elevation={0} className="login-card login-card-elegant" sx={{ p: 0, width: '100%', position:'relative', overflow:'hidden' }}>
                <Box className="login-card-header" sx={{ p: 2.2, display: 'flex', alignItems: 'center', gap: 1.6, position:'relative', overflow:'hidden' }}>
                    <MiniMatrix height={96} opacity={0.18} />
                    <Avatar sx={{ bgcolor: 'rgba(25,118,210,0.12)', width: 48, height: 48 }}>
                        <FingerprintIcon sx={{ color: '#1976D2' }} />
                    </Avatar>
                    <Box>
                        <Typography variant="h6" className="brand-elegant" sx={{ m: 0 }}>MISTRAL</Typography>
                        <Typography variant="body2" className="brand-caption">Bienvenido · Acceso a la plataforma</Typography>
                    </Box>
                </Box>
                <Divider sx={{ opacity: .3 }} />
                <Box sx={{ px: { xs: 2.5, md: 4 }, pt: 2.5, pb: 3.5 }}>
                <Tabs value={tab} onChange={(_,v)=>setTab(v)} textColor="primary" indicatorColor="primary" sx={{ mb: 2 }}>
                    <Tab label="Iniciar sesión" value="login" />
                    <Tab label="Registrar" value="register" />
                </Tabs>
                {tab==='login' && (
                <>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                <form onSubmit={handleSubmit} className="login-input">
                    <TextField
                        label="Usuario o Correo Electrónico"
                        type="text"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        fullWidth
                        required
                        margin="normal"
                        placeholder="Ingresa tu usuario"
                        InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                        label="Contraseña"
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        fullWidth
                        required
                        margin="normal"
                        placeholder="Ingresa tu contraseña"
                        InputLabelProps={{ shrink: true }}
                    />
                    <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        disabled={loading}
                        sx={{ mt: 2, backgroundColor: '#0A57FF', color: '#fff', fontWeight: 800, letterSpacing: '.03em', '&:hover': { backgroundColor: '#0847D3' } }}
                    >
                        {loading ? 'Ingresando...' : 'Ingresar'}
                    </Button>
                </form>
                <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                    <MuiLink component="button" type="button" sx={{ color: '#90caf9', textDecoration: 'none' }} onClick={()=>window.alert('Por ahora, contacta soporte para recuperar tu contraseña.')}>¿Olvidó su contraseña?</MuiLink>
                    <MuiLink href="#tutorial" sx={{ color: '#90caf9' }}>Ver tutorial en video</MuiLink>
                </Box>
                <Box sx={{ mt: 2, fontSize: 13, textAlign: 'center' }}>
                    ¿No tienes cuenta?{' '}
                    <MuiLink href="#registrar" sx={{ fontWeight: 700, color: '#90caf9' }} onClick={()=>setTab('register')}>Registrar</MuiLink>
                </Box>
                </>
                )}

                {tab==='register' && (
                <>
                {regMsg && <Alert severity="success" sx={{ mb: 2 }}>{regMsg}</Alert>}
                <form onSubmit={async (e)=>{
                    e.preventDefault(); setRegLoading(true); setRegMsg('');
                    try { await axios.post(`${apiBase}/api/consultas/web/registro`, { email: regEmail.trim(), password: regPassword }); setRegMsg('Registro exitoso. Ya puedes iniciar sesión.'); setTab('login'); setEmail(regEmail); }
                    catch(err:any){ alert(err.response?.data?.error || 'No se pudo registrar'); }
                    finally{ setRegLoading(false); }
                }}>
                    <Typography className="register-legend">Regístrate Gratis</Typography>
                    <TextField label="Usuario" placeholder="Ingresa un nombre de usuario" fullWidth required margin="normal" InputLabelProps={{ shrink:true }} />
                    <TextField label="Correo electrónico" type="email" fullWidth required margin="normal" value={regEmail} onChange={e=>setRegEmail(e.target.value)} InputLabelProps={{ shrink:true }} placeholder="ejemplo@gmail.com" />
                    <TextField label="Contraseña" type="password" fullWidth required margin="normal" value={regPassword} onChange={e=>setRegPassword(e.target.value)} InputLabelProps={{ shrink:true }} />
                    <Box className="fake-captcha" sx={{ mt: 2 }}>
                        <div className="box" />
                        <span>No soy un robot</span>
                    </Box>
                    <Button type="submit" variant="contained" fullWidth disabled={regLoading} sx={{ mt: 2, backgroundColor: '#0A57FF', color: '#fff', fontWeight: 800, letterSpacing: '.03em', '&:hover': { backgroundColor: '#0847D3' } }}>{regLoading ? 'Registrando...' : 'Crear cuenta'}</Button>
                    <div className="terms">Al registrarse acepta los términos de uso de MISTRAL.</div>
                </form>
                <Box sx={{ mt: 2, fontSize: 13, textAlign: 'center' }}>¿Ya tienes cuenta? <MuiLink component="button" onClick={()=>setTab('login')} sx={{ color:'#90caf9' }}>Inicia sesión</MuiLink></Box>
                </>
                )}

                <Box sx={{ mt: 1.5, fontSize: 12, textAlign: 'center', opacity: .75 }}>
                    © 2025 Azura. Desarrollado por Azura
                </Box>
                </Box>
                </Paper>
            </Dialog>

            {/* Beneficios/Servicios principales */}
            {showLanding && (
            <Box id="section-servicios" sx={{ mt: 10, width: '100%', display: 'flex', justifyContent: 'center' }}>
                <Box className="section-wrap" sx={{ width: 'min(1100px, 94vw)' }}>
                    <Typography variant="h4" sx={{ fontWeight: 900, mb: 3 }}>Beneficios del Servicio</Typography>
                    <Box className="feature-grid">
                        <Paper className="feature-card"><Typography variant="h6">Consultas Optimizadas</Typography><Typography variant="body2">Respuestas rápidas y efectivas con infraestructura escalable.</Typography></Paper>
                        <Paper className="feature-card"><Typography variant="h6">Compatibilidad con APIs</Typography><Typography variant="body2">Integración simple y formatos compatibles, siempre optimizados.</Typography></Paper>
                        <Paper className="feature-card"><Typography variant="h6">Panel de Control</Typography><Typography variant="body2">Historial, reportes y opciones avanzadas a un clic.</Typography></Paper>
                        <Paper className="feature-card"><Typography variant="h6">Interfaz Intuitiva</Typography><Typography variant="body2">Experiencia clara y centrada en el usuario.</Typography></Paper>
                        <Paper className="feature-card"><Typography variant="h6">Soporte 24/7</Typography><Typography variant="body2">Atención por chat, correo y tickets en todo momento.</Typography></Paper>
                        <Paper className="feature-card"><Typography variant="h6">Seguridad Garantizada</Typography><Typography variant="body2">Cifrado avanzado extremo a extremo.</Typography></Paper>
                    </Box>
                </Box>
            </Box>
            )}

            {/* Panel Nosotros en modal, mantiene cabecera */}
            <Dialog fullScreen open={aboutOpen} onClose={()=>setAboutOpen(false)}>
                <AppBar sx={{ position: 'relative', background:'#0a1a12', borderBottom:'1px solid #00ff8855' }}>
                    <Toolbar>
                        <IconButton edge="start" color="inherit" onClick={()=>setAboutOpen(false)} aria-label="cerrar">
                            <CloseIcon />
                        </IconButton>
                        <Typography sx={{ ml: 2, flex: 1, fontWeight:800 }}>Nosotros</Typography>
                        <Button color="inherit" onClick={()=>setAboutOpen(false)}>Cerrar</Button>
                    </Toolbar>
                </AppBar>
                <Box sx={{ p: 3 }}>
                    <Box className="hero-nosotros" />
                    <Box className="section-wrap" sx={{ width: 'min(1100px, 94vw)', mx: 'auto', my: 4 }}>
                        <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>Innovación y tecnología al servicio de tu negocio</Typography>
                        <Typography variant="body1" sx={{ opacity: .9, mb: 2 }}>
                            Brindamos soluciones tecnológicas precisas, seguras y profesionales con una experiencia de usuario impecable.
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>Valores</Typography>
                        <Typography variant="body2" sx={{ opacity: .9 }}>
                            Confidencialidad, eficiencia y excelencia en cada interacción.
                        </Typography>
                    </Box>
                </Box>
            </Dialog>

            {/* Footer */}
            {showLanding && (
            <Box className="footer-site">
                <Box className="footer-wrap">
                    <div className="footer-col">
                        <div className="footer-title">Nosotros</div>
                        <div className="footer-text">Somos una plataforma enfocada en precisión y confiabilidad de la información.</div>
                    </div>
                    <div className="footer-col">
                        <div className="footer-title">Servicios</div>
                        <ul>
                            <li>Soluciones tecnológicas</li>
                            <li>Servicio de APIs</li>
                            <li>Consultas rápidas</li>
                            <li>Panel de control</li>
                        </ul>
                    </div>
                    <div className="footer-col">
                        <div className="footer-title">Contacto</div>
                        <div><MuiLink href={telegramUrl} target="_blank" rel="noopener" sx={{ color:'#90caf9' }}>Telegram</MuiLink></div>
                        <div><MuiLink href="mailto:contacto@azura.app" sx={{ color:'#90caf9' }}>contacto@azura.app</MuiLink></div>
                    </div>
                </Box>
                <div className="footer-legal">© 2025 Azura — <MuiLink href="#" sx={{ color:'#90caf9' }}>Términos & Condiciones</MuiLink> · <MuiLink href="#" sx={{ color:'#90caf9' }}>Políticas de Privacidad</MuiLink></div>
            </Box>
            )}
        </Box>
    );
};

export default Login; 