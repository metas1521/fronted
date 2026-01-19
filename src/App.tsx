import React, { useState } from 'react';
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import { Box, Toolbar } from '@mui/material';
import UserList from './components/UserList';
import PagoList from './components/PagoList';
import ComandoList from './components/ComandoList';
import Dashboard from './components/Dashboard';
import Estadisticas from './components/Estadisticas';
import AdminPanel from './pages/AdminPanel';
import ConsultasPanel from './pages/ConsultasPanel';
import UserPanel from './pages/UserPanel';

const App: React.FC = () => {
    const [token, setToken] = useState<string | null>(null);
    const [section, setSection] = useState('dashboard');
    const [userId, setUserId] = useState<string | null>(null);
    const [userInfo, setUserInfo] = useState<any>(null);

    // En el primer render tomamos el token almacenado
    React.useEffect(() => {
        const saved = localStorage.getItem('token');
        if (saved) {
            setToken(saved);
            const info = parseToken(saved);
            setUserId(info.id);
            if (info.nivel === 1) {
                setSection('admin');
            } else {
                setSection('consultas');
            }
        }
    }, []);

    const parseToken = (jwt: string): { nivel: number | null; id: string | null } => {
        try {
            const base64Url = jwt.split('.')[1];
            if (!base64Url) return { nivel: null, id: null };
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const padded = base64.padEnd(base64.length + (4 - (base64.length % 4 || 4)) % 4, '=');
            const payload = JSON.parse(atob(padded));
            const nivelRaw = payload?.nivelAccesoId;
            const nivelNum = typeof nivelRaw === 'string' ? Number(nivelRaw) : nivelRaw;
            const idVal = payload?.id != null ? String(payload.id) : null;
            return { nivel: Number.isFinite(nivelNum) ? nivelNum : null, id: idVal };
        } catch {
            return { nivel: null, id: null };
        }
    };

    const handleLogin = (jwt: string, userInfo: any) => {
        console.log('🔐 [APP] Login exitoso');
        console.log('   🎯 Usuario:', userInfo.username);
        console.log('   🏷️ Nivel:', userInfo.nivelAcceso);
        
        setToken(jwt);
        setUserInfo(userInfo);
        localStorage.setItem('token', jwt);
        
        const info = parseToken(jwt);
        setUserId(info.id);
        
        // Redirección según nivel de acceso
        if (info.nivel === 1) {
            console.log('   🚀 Redirigiendo a Panel de Administración');
            setSection('admin');
        } else {
            console.log('   🚀 Redirigiendo a Panel de Usuario');
            setSection('consultas');
        }
    };

    React.useEffect(() => {
        if (!token) return;
        const info = parseToken(token);
        setUserId(info.id);
        if (info.nivel === 1) setSection('admin'); else setSection('consultas');
    }, [token]);

    const handleNavigate = (sec: string) => {
        if (sec === 'logout') {
            console.log('🚪 [APP] Logout del usuario');
            setToken(null);
            setUserInfo(null);
            localStorage.removeItem('token');
            setSection('dashboard');
        } else {
            setSection(sec);
        }
    };

    if (!token) {
        return <Login onLogin={handleLogin} />;
    }

    const onLogout = () => {
        console.log('🚪 [APP] Logout desde panel');
        setToken(null);
        setUserInfo(null);
        localStorage.removeItem('token');
        setSection('dashboard');
    };

    // Renderizar panel según nivel de acceso
    if (section === 'admin') {
        console.log('🎯 [APP] Renderizando Panel de Administración');
        return <AdminPanel onLogout={onLogout} />;
    }
    
    if (section === 'consultas') {
        console.log('🎯 [APP] Renderizando Panel de Usuario');
        return <UserPanel onLogout={onLogout} telethonUserId={userId || undefined} />;
    }

    // Panel por defecto (no debería llegar aquí)
    return (
      <Box sx={{ display: 'flex' }}>
        <Sidebar onNavigate={handleNavigate} />
        <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
          <Toolbar />
          {section === 'dashboard' && <Dashboard />}
          {section === 'usuarios' && <UserList />}
          {section === 'pagos' && <PagoList />}
          {section === 'comandos' && <ComandoList />}
          {section === 'estadisticas' && <Estadisticas />}
        </Box>
      </Box>
    );
};

export default App; 