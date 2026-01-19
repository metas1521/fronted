import React, { useMemo } from 'react';
import { Box, Grid, Paper, Typography, Avatar, Button, Chip, Divider, List, ListItemButton, ListItemText, Checkbox, MenuItem, Pagination } from '@mui/material';
import DashboardLayout from '../components/DashboardLayout';
import MiniMatrix from '../components/MiniMatrix';
import MatrixBackground from '../components/MatrixBackground';
import { Dialog, AppBar, Toolbar, IconButton, TextField } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import TelegramIcon from '@mui/icons-material/Telegram';
import LogoutIcon from '@mui/icons-material/Logout';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';

const UserPanel: React.FC<{ onLogout?: () => void; telethonUserId?: string }> = ({ onLogout, telethonUserId }) => {
  
  const handleLogout = () => {
    // Usar la función onLogout que viene como prop
    if (onLogout) {
      onLogout();
    }
  };

  const lineData = useMemo(() => (
    Array.from({ length: 12 }).map((_, i) => ({ mes: i + 1, valor: Math.max(0, Math.round(10 + (i * 2) + (Math.sin(i) * 5))) }))
  ), []);

  const [panelOpen, setPanelOpen] = React.useState<string | null>(null);
  const [mobileText, setMobileText] = React.useState('');
  const [mobileMessages, setMobileMessages] = React.useState<{ id:string; text:string; who:'yo'|'bot'; at:number }[]>([]);
  const [showCommandError, setShowCommandError] = React.useState(false);
  const [consultas, setConsultas] = React.useState<Array<{
    id: string;
    tipo: string;
    comando: string;
    estado: 'completado' | 'pendiente' | 'error';
    fecha: string;
    resultado: string;
    timestamp: number;
    tiempoRestante: number;
  }>>([]);
  const mobileUserId = telethonUserId ? `WEB-${telethonUserId}` : 'WEB-UI';
  const lastAtRef = React.useRef(0);
  const seenIdsRef = React.useRef<Set<string>>(new Set());
  const noMsgCountRef = React.useRef(0);
  const pendingRef = React.useRef<{ active: boolean; baseline: number; timerId: number | null; startAt: number }>({ active: false, baseline: 0, timerId: null, startAt: 0 });
  const initializedRef = React.useRef(false);
  const pollDelayRef = React.useRef(1500);
  const preferRef = React.useRef<string>('');
  const [rechargeOpen, setRechargeOpen] = React.useState(false);
  const [useUsd, setUseUsd] = React.useState(false);
  const [rechargeAmount, setRechargeAmount] = React.useState('');
  const exchangeRate = 3.66;
  type Plan = { id: number; nombre: string; precio: number; duracion: number; tipo: string };
  const [plans, setPlans] = React.useState<Plan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (!rechargeOpen) return;
    (async () => {
      try {
        const r = await axios.get('http://localhost:4000/api/panel/planes');
        setPlans(r.data || []);
      } catch {
        setPlans([]);
      }
    })();
  }, [rechargeOpen]);

  React.useEffect(() => {
    if (!selectedPlanId) return;
    const plan = plans.find(p => p.id === selectedPlanId);
    if (!plan) return;
    const amount = useUsd ? (plan.precio / exchangeRate) : plan.precio;
    setRechargeAmount(String(amount.toFixed(2)));
  }, [selectedPlanId, useUsd, plans]);

  // Inicializar consultas con temporizadores
  React.useEffect(() => {
    const consultasIniciales = [
      { id: '1', tipo: 'DNI', comando: '/dni 75807865', estado: 'completado' as const, fecha: '2025-01-18 13:33', resultado: 'Imagen + datos personales', timestamp: Date.now() - 10 * 60 * 1000, tiempoRestante: 20 * 60 },
      { id: '2', tipo: 'Vehículo', comando: '/seeker ABC123', estado: 'completado' as const, fecha: '2025-01-18 12:15', resultado: 'PDF con información completa', timestamp: Date.now() - 15 * 60 * 1000, tiempoRestante: 15 * 60 },
      { id: '3', tipo: 'SUNARP', comando: '/sunarp 12345678', estado: 'pendiente' as const, fecha: '2025-01-18 11:45', resultado: 'En proceso...', timestamp: Date.now() - 5 * 60 * 1000, tiempoRestante: 25 * 60 },
      { id: '4', tipo: 'RENIEC', comando: '/reniec 87654321', estado: 'completado' as const, fecha: '2025-01-18 10:30', resultado: 'Datos verificados', timestamp: Date.now() - 20 * 60 * 1000, tiempoRestante: 10 * 60 },
      { id: '5', tipo: 'SUNAT', comando: '/sunat 20123456789', estado: 'error' as const, fecha: '2025-01-18 09:20', resultado: 'RUC no encontrado', timestamp: Date.now() - 25 * 60 * 1000, tiempoRestante: 5 * 60 },
      { id: '6', tipo: 'Financiero', comando: '/infocorp 12345678', estado: 'completado' as const, fecha: '2025-01-17 16:45', resultado: 'Reporte de deudas', timestamp: Date.now() - 24 * 60 * 60 * 1000, tiempoRestante: 0 },
      { id: '7', tipo: 'Estudios', comando: '/sunedu 12345678', estado: 'completado' as const, fecha: '2025-01-17 15:30', resultado: 'Certificado de estudios', timestamp: Date.now() - 24 * 60 * 60 * 1000, tiempoRestante: 0 },
      { id: '8', tipo: 'Telefonía', comando: '/telefono 999888777', estado: 'completado' as const, fecha: '2025-01-17 14:15', resultado: 'Información del operador', timestamp: Date.now() - 24 * 60 * 60 * 1000, tiempoRestante: 0 },
      { id: '9', tipo: 'Familiares', comando: '/familiares 12345678', estado: 'pendiente' as const, fecha: '2025-01-17 13:00', resultado: 'En proceso...', timestamp: Date.now() - 24 * 60 * 60 * 1000, tiempoRestante: 0 },
      { id: '10', tipo: 'Certificados', comando: '/antecedentes 12345678', estado: 'completado' as const, fecha: '2025-01-17 12:30', resultado: 'Certificado sin antecedentes', timestamp: Date.now() - 24 * 60 * 60 * 1000, tiempoRestante: 0 }
    ];
    
    setConsultas(consultasIniciales);
  }, []);

  // Temporizador para eliminar consultas expiradas (cada minuto)
  React.useEffect(() => {
    const interval = setInterval(() => {
      setConsultas(prev => {
        const ahora = Date.now();
        const consultasActualizadas = prev.map(consulta => {
          const tiempoTranscurrido = Math.floor((ahora - consulta.timestamp) / 1000 / 60); // en minutos
          const tiempoRestante = Math.max(0, 30 - tiempoTranscurrido);
          return { ...consulta, tiempoRestante };
        }).filter(consulta => consulta.tiempoRestante > 0); // Eliminar consultas expiradas
        
        return consultasActualizadas;
      });
    }, 60000); // Actualizar cada minuto

    return () => clearInterval(interval);
  }, []);

  // Validación en tiempo real del comando
  React.useEffect(() => {
    if (mobileText.startsWith('/') && mobileText.length > 0) {
      setShowCommandError(!isValidCommand(mobileText));
    } else {
      setShowCommandError(false);
    }
  }, [mobileText]);
  const mobileCommands = useMemo(() => ([
    // RENIEC
    { cmd: '/dni', desc: 'RENIEC ONLINE (Lvl 1) - Datos C4 y foto rostro' },
    { cmd: '/dnif', desc: 'RENIEC ONLINE (Lvl 2) - Datos C4, foto rostro, firma y huellas' },
    { cmd: '/dnid', desc: 'RENIEC DATABASE (Lvl 1) - Datos C4 y foto rostro' },
    { cmd: '/dnifd', desc: 'RENIEC DATABASE (Lvl 2) - Datos C4, foto rostro, firma y huellas' },
    { cmd: '/nm', desc: 'Buscar DNI por Nombres (Jose|Castillo|Terrones)' },
    { cmd: '/dnivir', desc: 'DNI VIRTUAL/DIGITAL [VIP] - Genera un DNI virtual ambas caras por DNI' },
    { cmd: '/dnive', desc: 'DNI VIRTUAL/DIGITAL ELECTRÓNICO [VIP] - Genera un DNI virtual electrónico ambas caras por DNI' },
    { cmd: '/c4', desc: 'FICHA RENIEC/C4 [VIP] - Genera una ficha RENIEC en PDF por DNI' },
    { cmd: '/c4w', desc: 'FICHA RENIEC/C4 BLANCO [VIP] - Genera una ficha RENIEC blanca en PDF por DNI' },
    { cmd: '/c4t', desc: 'CERTIFICADO INSCRIPCIÓN C4 [VIP] - Genera un certificado de inscripción en PDF por DNI' },
    // ACTAS
    { cmd: '/actan', desc: 'ACTA NACIMIENTO [VIP] - Busca actas de nacimiento por DNI' },
    { cmd: '/actam', desc: 'ACTA MATRIMONIO [VIP] - Busca actas de matrimonio por DNI' },
    { cmd: '/actad', desc: 'ACTA DEFUNCIÓN [VIP] - Busca actas de defunción por DNI' },
    { cmd: '/actanpdf', desc: 'Acta Nacimiento PDF' },
    { cmd: '/actampdf', desc: 'Acta Matrimonio PDF' },
    { cmd: '/actadpdf', desc: 'Acta Defunción PDF' },
    // DELITOS / ANTECEDENTES
    { cmd: '/mpfn', desc: 'FISCALIA/MPFN [HACKER] - Búsqueda fiscal de delitos y agraviaciones por DNI' },
    { cmd: '/mpfnv', desc: 'FISCALIA/MPFN V2 [HACKER] - Búsqueda fiscal por nombres y apellidos completos' },
    { cmd: '/mpfnpdf', desc: 'FISCALIA/MPFN PDF [HACKER] - Búsqueda fiscal por nombres en formato PDF' },
    { cmd: '/ant', desc: 'ANTECEDENTES ONLINE [DOXER] - Buscar antecedentes de una persona por DNI' },
    { cmd: '/antpdf', desc: 'ANTECEDENTES PDF [DOXER] - Busca y genera documento de antecedentes por DNI' },
    { cmd: '/rq', desc: 'REQUISITORIAS ONLINE [VIP] - Busca requisitorias de una persona por DNI' },
    { cmd: '/rqpdf', desc: 'REQUISITORIAS PDF [VIP] - Busca y genera documento de requisitorias por DNI' },
    { cmd: '/denuncias', desc: 'DENUNCIAS - SIDPOL PDF [DOXER] - Busca y genera documentos de denuncias por DNI' },
    { cmd: '/antpenver', desc: 'ANTECEDENTES PENALES VERIFICADOR [VIP] - Ver si contiene antecedentes penales' },
    { cmd: '/antpolver', desc: 'ANTECEDENTES POLICIALES VERIFICADOR [VIP] - Ver si contiene antecedentes policiales' },
    { cmd: '/antjudver', desc: 'ANTECEDENTES JUDICIALES VERIFICADOR [VIP] - Ver si contiene antecedentes judiciales' },
    { cmd: '/antpenal', desc: 'ANTECEDENTES PENALES [VIP] - Genera antecedentes penales en PDF por DNI' },
    { cmd: '/antpol', desc: 'ANTECEDENTES POLICIALES [VIP] - Genera antecedentes policiales en PDF por DNI' },
    { cmd: '/antjud', desc: 'ANTECEDENTES JUDICIALES [VIP] - Genera antecedentes judiciales en PDF por DNI' },
    { cmd: '/rqv', desc: 'REQUISITORIAS VEHICULARES [DOXER] - Busca requisitorias de un vehículo por placa' },
    { cmd: '/rqvpdf', desc: 'REQUISITORIAS VEHICULARES PDF [DOXER] - Busca y genera documento de requisitorias vehiculares' },
    { cmd: '/detenciones', desc: 'DETENCIONES [DOXER] - Busca detenciones de una persona por DNI' },
    { cmd: '/delitos', desc: 'Delitos por Nombre' },
    { cmd: '/delitosdni', desc: 'Delitos por DNI' },
    // SUNARP / VEHICULAR
    { cmd: '/sunarp', desc: 'SUNARP [VIP] - Busca propiedades de una persona por DNI' },
    { cmd: '/sunarpdf', desc: 'SUNARP PDF [VIP] - Genera documentos de propiedades en PDF' },
    { cmd: '/pla', desc: 'PLACAS [VIP] - Info vehicular por placa o DNI' },
    { cmd: '/partida', desc: 'PARTIDA SUNARP [DOXER] - Busca y genera partidas SUNARP' },
    { cmd: '/tive', desc: 'TARJETA IDENTIFICACIÓN VEHICULAR [HACKER/SELLER] - Genera PDF de tarjeta de propiedad' },
    { cmd: '/biv', desc: 'BOLETA INFORMATIVA VEHICULAR [DOXER] - Genera boleta informativa por placa' },
    { cmd: '/tivep', desc: 'TIVE - MODO 2 [HACKER/SELLER] - Genera PDF de tarjeta de propiedad' },
    { cmd: '/placap', desc: 'PLACA INF COMPLETA [VIP] - Información completa del vehículo en texto' },
    { cmd: '/seeker', desc: 'SEEKER [VIP] - Genera datos seeker en PDF por DNI' },
    { cmd: '/sunarpn', desc: 'Propiedades por Nombres' },
    { cmd: '/placan', desc: 'Vehículos por Nombres' },
    // TELEFONÍA
    { cmd: '/tel', desc: 'TELEFONOS [FREE/VIP] - Busca líneas por DNI y titulares por número' },
    { cmd: '/telp', desc: 'TELEFONOS TIEMPO REAL [HACKER] - Busca líneas de un DNI en tiempo real y titulares por número actualizados hasta 2025' },
    { cmd: '/bitel', desc: 'TITULAR BITEL [VIP] - Busca el titular de un número Bitel en tiempo real' },
    { cmd: '/claro', desc: 'TITULAR CLARO [VIP] - Busca el titular de un número Claro en tiempo real' },
    { cmd: '/teln', desc: 'Teléfonos por Nombres' },
    { cmd: '/titularn', desc: 'Titulares por Nombres' },
    // FAMILIARES / ESTUDIOS
    { cmd: '/hogar', desc: 'HOGAR [VIP] - Obtén información clasificación socioeconómica del hogar de una persona' },
    { cmd: '/fam', desc: 'FAMILIA [VIP] - Busca personas con las que vive o convive una persona por DNI' },
    { cmd: '/tra', desc: 'TRABAJOS [VIP] - Buscar historial de trabajos por DNI' },
    { cmd: '/sunedu', desc: 'SUNEDU [VIP] - Buscar historial de títulos de Universidades por DNI' },
    { cmd: '/ag', desc: 'ARBOL GENEALOGICO [VIP] - Busca árbol genealógico de una persona por DNI' },
    { cmd: '/famn', desc: 'Familiares por Nombres' },
    { cmd: '/tran', desc: 'Trabajos por Nombres' },
    // FINANCIERO
    { cmd: '/afp', desc: 'AFP [VIP] - Búsqueda AFP por DNI' },
    { cmd: '/finan', desc: 'FINANCIERO [VIP] - Búsqueda financiera por DNI' },
    { cmd: '/sbs', desc: 'SBS [VIP] - Búsqueda SBS por DNI' },
    { cmd: '/co', desc: 'CORREOS [VIP] - Búsqueda de correos por DNI' },
    { cmd: '/dir', desc: 'DIRECCIONES [VIP] - Búsqueda de direcciones por DNI' },
    { cmd: '/sunat', desc: 'SUNAT [VIP] - Búsqueda SUNAT por RUC o DNI' },
    { cmd: '/trabajadores', desc: 'CONSULTA DE TRABAJADORES [VIP] - Búsqueda de trabajadores de una empresa mediante RUC' },
    { cmd: '/sueldos', desc: 'SUELDOS [VIP] - Busca sueldos de una persona mediante DNI' },
    { cmd: '/finann', desc: 'Financiero por Nombres' },
    { cmd: '/corn', desc: 'Correos por Nombres' },
    { cmd: '/dirn', desc: 'Direcciones por Nombres' },
    // CERTIFICADOS
    { cmd: '/cert', desc: 'Certificados por DNI' },
    { cmd: '/certant', desc: 'Certificado de Antecedentes' },
    { cmd: '/certtra', desc: 'Certificado de Trabajo' },
    { cmd: '/certest', desc: 'Certificado de Estudios' },
    { cmd: '/certres', desc: 'Certificado de Residencia' },
    { cmd: '/certn', desc: 'Certificados por Nombres' },
    // EXTRANJEROS
    { cmd: '/cedulav', desc: '🇻🇪 CEDULA VENEZOLANA [DOXER] - Consulta información de venezolanos mediante CEDULA' },
    { cmd: '/cedulab', desc: '🇧🇴 CEDULA BOLIVIANA [DOXER] - Consulta información de bolivianos mediante CEDULA' },
    { cmd: '/cedulae', desc: '🇪🇨 CEDULA ECUATORIANA [DOXER] - Consulta información de ecuatorianos mediante CEDULA' },
    { cmd: '/cedulac', desc: 'Cédula Colombiana' },
    { cmd: '/dniarg', desc: 'DNI Argentino' },
    { cmd: '/rut', desc: 'RUT Chileno' },
    { cmd: '/nmv', desc: '🇻🇪 BUSQUEDA DE NOMBRES VENEZUELA [DOXER] - Consulta información de venezolanos mediante nombres' },
    { cmd: '/nmb', desc: '🇧🇴 BUSQUEDA DE NOMBRES BOLIVIA [DOXER] - Consulta información de bolivianos mediante nombres' },
    { cmd: '/extranjeros', desc: 'Extranjeros en Perú por Nombres' },
    // EXTRAS
    { cmd: '/donate', desc: 'DONATE [SELLER] - Dona coins a otros usuarios' },
    { cmd: '/mtc', desc: 'MTC [VIP] - Obtén información MTC de una persona mediante DNI' },
    { cmd: '/seguro', desc: 'Seguro Integral de Salud' },
    { cmd: '/correo', desc: 'Búsqueda de correos' },
    { cmd: '/yape', desc: 'Generar baucher Yape' },
    { cmd: '/plin', desc: 'Generar baucher Plin' },
    { cmd: '/buscar', desc: 'BÚSQUEDA GENERAL [VIP] - Búsqueda general por Nombres' },
    { cmd: '/buscarav', desc: 'BÚSQUEDA AVANZADA [VIP] - Búsqueda avanzada por Nombres' },
    { cmd: '/buscarplaca', desc: 'BÚSQUEDA PLACA [VIP] - Búsqueda de vehículos por placa' },
    { cmd: '/buscardni', desc: 'BÚSQUEDA DNI [VIP] - Búsqueda de personas por DNI' },
    // SUNAT / EMPRESAS (genérico)
    { cmd: '/ruc', desc: 'Consulta RUC empresa' },
    // COMANDOS ESPECIALES
    { cmd: '/licencia', desc: 'LICENCIA DE CONDUCIR ELECTRÓNICA [VIP] - Genera licencias de conducir mediante DNI' },
    { cmd: '/agv', desc: 'ÁRBOL GENEALÓGICO VISUAL [VIP] - Genera listado de familiares organizado con imagen' },
    { cmd: '/help', desc: 'AYUDA [FREE] - Muestra todos los comandos disponibles' },
    { cmd: '/status', desc: 'ESTADO [FREE] - Verifica el estado del sistema' },
    { cmd: '/credits', desc: 'CRÉDITOS [FREE] - Muestra tus créditos disponibles' },
    { cmd: '/history', desc: 'HISTORIAL [FREE] - Muestra tu historial de consultas' },
  ]), []);
  const isCommandMode = mobileText.trim().startsWith('/');
  const commandQuery = isCommandMode ? mobileText.trim().slice(1).toLowerCase() : '';
  const filteredCommands = useMemo(() => {
    if (!isCommandMode) return [];
    if (!commandQuery) return mobileCommands;
    return mobileCommands.filter(c => c.cmd.slice(1).toLowerCase().includes(commandQuery));
  }, [isCommandMode, commandQuery, mobileCommands]);
  const handleOpenPanel = (_group: string, item: string) => setPanelOpen(item);
  const handleClosePanel = () => setPanelOpen(null);
  const showDashboard = false;
  const openTelegramSupport = (message: string) => {
    const base = (import.meta as any).env?.VITE_TELEGRAM_URL || 'https://t.me/bmrx';
    const url = `${base}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  // Función para validar si el texto es un comando válido - SOLO comandos EXACTOS de la lista
  const isValidCommand = (text: string): boolean => {
    const trimmed = text.trim();
    
    // SOLO comandos que empiecen con "/" son válidos
    if (!trimmed.startsWith('/')) return false;
    
    // Verificar si coincide EXACTAMENTE con algún comando de la lista
    const exactMatch = mobileCommands.some(cmd => {
      const cmdLower = cmd.cmd.toLowerCase();
      const textLower = trimmed.toLowerCase();
      
      // SOLO coincidencia exacta del comando base (sin parámetros)
      if (textLower === cmdLower) return true;
      
      // Comando con parámetros (debe tener EXACTAMENTE un espacio después del comando)
      if (textLower.startsWith(cmdLower + ' ')) {
        const params = textLower.substring(cmdLower.length + 1).trim();
        // Verificar que tenga parámetros válidos (no solo espacios)
        return params.length > 0 && params.length <= 50; // Máximo 50 caracteres de parámetros
      }
      
      // NO permitir variaciones, abreviaciones o comandos similares
      return false;
    });
    
    return exactMatch;
  };

  React.useEffect(()=>{
    if(panelOpen === 'Móvil Pro'){
      // Reset de sesión de chat al abrir Móvil Pro
      lastAtRef.current = Date.now() - 2000; // evitar backfill histórico
      seenIdsRef.current.clear();
      setMobileMessages([]);
      noMsgCountRef.current = 0;
      if (pendingRef.current.timerId) { clearTimeout(pendingRef.current.timerId); }
      pendingRef.current = { active: false, baseline: 0, timerId: null, startAt: 0 };
      initializedRef.current = false;
    }
  }, [panelOpen]);

  React.useEffect(()=>{
    if(panelOpen !== 'Móvil Pro') return;
    let stop = false;
    const apiBase = (import.meta as any).env?.VITE_API_URL || 'http://localhost:4000';
    
    // Polling más agresivo para respuestas rápidas
    const poll = async () => {
      try{
        const r = await axios.get(`${apiBase}/api/telethon/mensajes`, { 
          params: { 
            user_id: mobileUserId, 
            sinceMs: lastAtRef.current, 
            prefer: preferRef.current 
          },
          // Timeout más corto para respuestas rápidas
          timeout: 3000
        });
        
        const items = Array.isArray(r.data) ? r.data : [];
        console.log('=== POLLING PRINCIPAL ===');
        console.log('Respuesta del backend (polling):', items);
        console.log('sinceMs:', lastAtRef.current);
        console.log('prefer:', preferRef.current);
        console.log('pendingRef:', pendingRef.current);
        console.log('========================');
        
        // DEBUG: Verificar cada item individualmente
        if (items.length > 0) {
          console.log('🔍 DEBUG: Analizando cada item del backend:');
          items.forEach((item, index) => {
            console.log(`   Item ${index + 1}:`, {
              type: item.type,
              file: item.file,
              url: item.url,
              caption: item.caption ? `${item.caption.substring(0, 50)}...` : 'NO CAPTION',
              at: item.at
            });
          });
        }
        
        if(items.length){
          noMsgCountRef.current = 0;
          let mapped = items.map((it:any)=>{
            const ts = Number(it.at)||Date.now();
            if(it.type === 'text') {
              const baseId = `txt:${ts}`;
              return { id: baseId, text: String(it.text||'').trim(), who: 'bot' as const, at: ts };
            }
            if(it.type === 'image') {
              const fullUrl = it.url?.startsWith('/') ? `${apiBase}${it.url}` : it.url;
              const baseId = `img:${it.file}`; // dedupe por archivo
              
              console.log('=== PROCESANDO IMAGEN (POLLING) ===');
              console.log('Datos originales:', it);
              console.log('URL construida:', fullUrl);
              console.log('Caption recibido:', it.caption);
              console.log('Caption tipo:', typeof it.caption);
              console.log('Caption longitud:', it.caption ? it.caption.length : 'undefined');
              console.log('File recibido:', it.file);
              
              // Asegurar que la imagen tenga toda la información necesaria
              const imageMessage = {
                id: baseId,
                text: '', // Las imágenes no tienen texto
                who: 'bot' as const,
                at: ts,
                type: 'image',
                url: fullUrl,
                caption: it.caption || '',
                file: it.file // Mantener referencia al archivo original
              };
              
              console.log('Mensaje de imagen procesado:', imageMessage);
              console.log('Caption en mensaje:', imageMessage.caption);
              console.log('===============================');
              return imageMessage;
            }
            if(it.type === 'pdf') {
              const fullUrl = it.url?.startsWith('/') ? `${apiBase}${it.url}` : it.url;
              const baseId = `pdf:${it.file}`;
              return { id: baseId, text: '', who: 'bot' as const, at: ts, type: 'pdf', url: fullUrl } as any;
            }
            const baseId = `unk:${it.file||ts}`;
            return { id: baseId, text: '', who: 'bot' as const, at: ts };
          });
          
          console.log('=== MAPPED DESPUÉS DE PROCESAR ===');
          console.log('mapped:', mapped);
          console.log('===============================');
          
          // Si estamos esperando PDF, aceptar solo PDFs posteriores al envío y quedarnos con el más reciente
          if (preferRef.current === 'pdf' && pendingRef.current.startAt) {
            const pdfs = mapped.filter((m:any)=>m.type==='pdf' && m.at >= (pendingRef.current.startAt - 1000));
            if (pdfs.length) {
              const lastPdf = pdfs.sort((a:any,b:any)=>a.at-b.at)[pdfs.length-1];
              mapped = [lastPdf];
            } else {
              mapped = [];
            }
          }
          
          // Si estamos esperando múltiples archivos (como /dnivir), agrupar anverso y reverso
          if (preferRef.current === 'multi') {
            console.log('=== PROCESANDO COMANDO MULTI ===');
            console.log('mapped antes del filtro:', mapped);
            
            // Para comandos multi como /dnivir, NO filtrar nada - mostrar todo
            console.log('Comando MULTI detectado (/dnivir) - mostrando TODOS los items sin filtros');
            console.log('TODOS los items disponibles:', mapped);
            
            // Solo ordenar por tipo, pero NO filtrar por tiempo
            if (mapped.length > 0) {
              const sorted = mapped.sort((a:any, b:any) => {
                if (a.type === 'text') return -1;
                if (b.type === 'text') return 1;
                if (a.type === 'image' && b.type === 'image') {
                  const aIsAnverso = a.file?.toLowerCase().includes('anverso');
                  const bIsAnverso = b.file?.toLowerCase().includes('reverso');
                  if (aIsAnverso && !bIsAnverso) return -1;
                  if (!aIsAnverso && bIsAnverso) return 1;
                }
                return 0;
              });
              console.log('sorted después del ordenamiento:', sorted);
              mapped = sorted;
            }
            
            // IMPORTANTE: Para comandos multi, NO filtrar por tiempo
            console.log('✅ Comando MULTI: Mostrando todas las imágenes sin filtros de tiempo');
          } else {
            // Para otros comandos, aplicar filtro de tiempo normal
            if (pendingRef.current.startAt) {
              const relevantItems = mapped.filter((m:any)=>m.at >= (pendingRef.current.startAt - 5000));
              if (relevantItems.length > 0) {
                mapped = relevantItems;
              }
            }
          }
          
          if (!initializedRef.current) {
            // Primera carga: insertar todo y marcar inicializado
            setMobileMessages(() => {
              const sorted = [...mapped].sort((a,b)=>a.at - b.at);
              seenIdsRef.current = new Set(sorted.map(m=>m.id));
              lastAtRef.current = Math.max(0, ...sorted.map(m=>m.at));
              initializedRef.current = true;
              // Cancelar pendiente si aplica
                              if (pendingRef.current.active && seenIdsRef.current.size > pendingRef.current.baseline) {
                  if (pendingRef.current.timerId) clearTimeout(pendingRef.current.timerId);
                  pendingRef.current = { active: false, baseline: 0, timerId: null, startAt: 0 };
                  // NO limpiar preferRef.current aquí para mantener la preferencia durante el polling
                }
              return sorted;
            });
          } else {
            const deduped = mapped.filter(m => {
              if(seenIdsRef.current.has(m.id)) return false;
              seenIdsRef.current.add(m.id);
              return true;
            });
            if(deduped.length){
              setMobileMessages(prev=>{
                const byId = new Map<string, any>();
                for(const m of prev) byId.set(m.id, m);
                for(const m of deduped) byId.set(m.id, m);
                const combined = Array.from(byId.values()).sort((a,b)=>a.at - b.at);
                // actualizar seenIdsRef con el conjunto real
                seenIdsRef.current = new Set(combined.map(m=>m.id));
                // actualizar lastAt con el más reciente agregado
                lastAtRef.current = Math.max(lastAtRef.current, ...deduped.map(m=>m.at));
                // Si había un envío pendiente, marcar como respondido
                if (pendingRef.current.active && seenIdsRef.current.size > pendingRef.current.baseline) {
                  if (pendingRef.current.timerId) clearTimeout(pendingRef.current.timerId);
                  pendingRef.current = { active: false, baseline: 0, timerId: null, startAt: 0 };
                  
                  // NO limpiar preferRef.current aquí para mantener la preferencia durante el polling
                  
                  // Actualizar estado de consultas pendientes a completado
                  setConsultas(prev => prev.map(consulta => {
                    if (consulta.estado === 'pendiente' && consulta.resultado === 'Enviando consulta...') {
                      return { ...consulta, estado: 'completado', resultado: 'Consulta completada exitosamente' };
                    }
                    return consulta;
                  }));
                }
                return combined;
              });
            }
          }
        } else {
          noMsgCountRef.current += 1;
          // Si no hay mensajes repetidamente y aún no mostramos nada, forzar backfill
          if (noMsgCountRef.current >= 6 && mobileMessages.length === 0) {
            lastAtRef.current = 0;
            seenIdsRef.current.clear();
          }
        }
      }catch(error){
        console.error('Error en polling:', error);
        // En caso de error, aumentar el delay para no saturar
        pollDelayRef.current = Math.min(pollDelayRef.current * 1.5, 5000);
      }
      
      if(!stop) {
        // Polling adaptativo: más rápido si hay actividad, más lento si no
        const hasRecentActivity = mobileMessages.length > 0 && 
          (Date.now() - lastAtRef.current) < 30000; // 30 segundos
        
        const adaptiveDelay = hasRecentActivity ? 300 : 800; // 300ms si hay actividad, 800ms si no
        setTimeout(poll, adaptiveDelay);
      }
    };
    
    // Iniciar polling inmediatamente
    poll();
    
    return ()=>{ stop = true; };
  }, [panelOpen, mobileUserId]);

  return (
    <DashboardLayout title="" onLogout={handleLogout} onOpenPanel={handleOpenPanel} onMobileProClick={() => setPanelOpen('Móvil Pro')}>
      <MatrixBackground opacity={0.08} />

      {showDashboard && (<>
      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #eef0f4' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar src="/logo_mistral.png" sx={{ width: 56, height: 56 }} />
              <Box>
                <Typography variant="subtitle2" sx={{ color: '#888' }}>PLAN FREE</Typography>
                <Typography variant="body2">brandin</Typography>
              </Box>
              <Box sx={{ ml: 'auto' }}>
                <Button size="small" variant="contained">Comprar créditos</Button>
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #eef0f4' }}>
                <Typography variant="caption" sx={{ color: '#888' }}>Plan Actual Disponible</Typography>
                <Typography variant="h6">Plan Free</Typography>
              </Paper>
            </Grid>
            <Grid item xs={12}>
              <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #eef0f4' }}>
                <Typography variant="caption" sx={{ color: '#888' }}>Créditos disponibles</Typography>
                <Typography variant="h6">5</Typography>
              </Paper>
            </Grid>
            <Grid item xs={12}>
              <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #eef0f4' }}>
                <Typography variant="caption" sx={{ color: '#888' }}>Consultas activas</Typography>
                <Typography variant="h6">{consultas.filter(c => c.tiempoRestante > 0).length}</Typography>
                <Typography variant="caption" sx={{ color: '#666' }}>de 30 min</Typography>
              </Paper>
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #eef0f4' }}>
            <Typography variant="subtitle2" sx={{ mb: 2 }}>Estadística de Consultas</Typography>
            <Box sx={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData}>
                  <XAxis dataKey="mes" tick={false} axisLine={false} />
                  <YAxis tick={false} axisLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="valor" stroke="#1976D2" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #eef0f4' }}>
            <Typography variant="subtitle2">Porcentaje de Créditos</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
              <Box sx={{ width: 120, height: 120, borderRadius: '50%', border: '10px solid #1976D2', position: 'relative' }}>
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>100%</Box>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ color: '#666' }}>Este mes</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>5</Typography>
                <Button size="small" sx={{ mt: 1 }} variant="outlined">Ver historial de consumos</Button>
              </Box>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #eef0f4' }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Nuestras Redes Sociales</Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: 'flex', gap: 3 }}>
              <Box>
                <Typography variant="caption" sx={{ color: '#888' }}>Youtube</Typography>
                <Typography variant="body2">Canal Azura</Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#888' }}>Facebook</Typography>
                <Typography variant="body2">Página Facebook</Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#888' }}>Whatsapp</Typography>
                <Typography variant="body2">Contacto</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #eef0f4' }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Últimos logs de sesión</Typography>
            <Divider sx={{ mb: 2 }} />
            <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th align="left">Fecha</th>
                  <th align="left">Detalle</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{new Date().toLocaleDateString()}</td>
                  <td>Se detectó un inicio de sesión</td>
                </tr>
              </tbody>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #eef0f4' }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Video de Demostración</Typography>
            <Box sx={{ position: 'relative', paddingTop: '56.25%' }}>
              <Box component="iframe" src="https://player.vimeo.com/video/76979871?h=7e7a6e3fce" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, borderRadius: 2 }} />
            </Box>
          </Paper>
        </Grid>

      </Grid>

      <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
        <Chip label="Dashboard" />
        <Chip label="/" />
        <Chip label="Dashboard" />
      </Box>
      </>)}
      {/* Fondo Matrix siempre activo al entrar al panel */}
      {/* Modal genérico para subpaneles */}
      <Dialog
        fullScreen
        open={!!panelOpen}
        onClose={handleClosePanel}
        PaperProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.35)' } }}
      >
        <Box sx={{ p: 3, position:'relative', minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <IconButton onClick={handleClosePanel} aria-label="cerrar" sx={{ position:'fixed', top:12, left:12, color:'#fff', zIndex:10 }}>
            <CloseIcon />
          </IconButton>
          {panelOpen === 'Móvil Pro' ? (
            <Box sx={{ display:'flex', justifyContent:'center', width:'100%' }}>
              <Box sx={{
                width: { xs: 380, md: 420 },
                height: { xs: 760, md: 840 },
                bgcolor:'#0a0f0c',
                borderRadius: '28px',
                border: '8px solid #1e2933',
                boxShadow: '0 20px 60px rgba(0,0,0,.5)',
                position:'relative',
                overflow:'hidden'
              }}>
                <MiniMatrix opacity={0.22} />
                <Box sx={{ position:'absolute', top:0, left:0, right:0, height:56, bgcolor:'#111a20', color:'#e6fff2', display:'flex', alignItems:'center', px:2, fontWeight:800, zIndex:1 }}>Móvil Pro</Box>
                <Box sx={{ position:'absolute', top:56, bottom:70, left:0, right:0, p:2, color:'#e6fff2', overflowY:'auto', zIndex:1 }}>
                  {/* Debug: Mostrar información del estado */}
                  {console.log('=== ESTADO ACTUAL ===')}
                  {console.log('mobileMessages.length:', mobileMessages.length)}
                  {console.log('mobileMessages completo:', mobileMessages)}
                  {console.log('========================')}
                  
                  {mobileMessages.length === 0 ? (
                    <Typography variant="body2" sx={{ opacity:.8 }}>Escribe un mensaje y presiona Enviar.</Typography>
                  ) : (
                    mobileMessages.map(m => (
                      <Box key={m.id} sx={{ display:'flex', justifyContent: m.who==='yo'?'flex-end':'flex-start', mb:1.2 }}>
                        {/* Debug: Mostrar información de cada mensaje */}
                        {console.log('=== PROCESANDO MENSAJE ===')}
                        {console.log('Mensaje:', m)}
                        {console.log('Tipo:', (m as any).type)}
                        {console.log('Who:', m.who)}
                        {console.log('========================')}
                        
                        {m.text ? (
                          <Box sx={{
                            bgcolor: m.who==='yo'?'#0A57FF':'#102a1f',
                            color:'#fff',
                            px:1.2, py:.8, borderRadius:1.6,
                            maxWidth:'78%'
                          }}>
                            <Typography variant="body2" sx={{ whiteSpace:'pre-wrap' }}>{m.text}</Typography>
                          </Box>
                        ) : (m as any).type === 'image' ? (
                          <Box sx={{ maxWidth:'78%' }}>
                            {/* Debug: Mostrar información completa de la imagen */}
                            {console.log('=== RENDERIZANDO IMAGEN ===')}
                            {console.log('Mensaje completo:', m)}
                            {console.log('Tipo:', (m as any).type)}
                            {console.log('URL:', (m as any).url)}
                            {console.log('Caption:', (m as any).caption)}
                            {console.log('File:', (m as any).file)}
                            {console.log('========================')}
                            
                            {/* Mostrar tipo de imagen (anverso/reverso) si está disponible */}
                            {(m as any).file && (
                              <Box sx={{ mb: 1, textAlign: 'center' }}>
                                <Chip 
                                  label={
                                    (m as any).file.toLowerCase().includes('anverso') ? 'ANVERSO' :
                                    (m as any).file.toLowerCase().includes('reverso') ? 'REVERSO' : 'IMAGEN'
                                  }
                                  size="small"
                                  sx={{ 
                                    bgcolor: (m as any).file.toLowerCase().includes('anverso') ? '#1976D2' : 
                                           (m as any).file.toLowerCase().includes('reverso') ? '#388E3C' : '#666',
                                    color: 'white',
                                    fontWeight: 700,
                                    fontSize: '0.7rem'
                                  }}
                                />
                              </Box>
                            )}
                            
                            {/* Verificar que la URL esté disponible */}
                            {(m as any).url ? (
                              <Box component="img" 
                                   src={(m as any).url} 
                                   alt={m.id} 
                                   sx={{ 
                                     width:'100%', 
                                     borderRadius:1.6,
                                     border: '2px solid #173040',
                                     boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                                   }}
                                   onError={(e) => {
                                     console.error('❌ Error cargando imagen:', (m as any).url);
                                     console.error('Detalles del error:', e);
                                     e.currentTarget.style.display = 'none';
                                   }}
                                   onLoad={() => {
                                     console.log('✅ Imagen cargada exitosamente:', (m as any).url);
                                   }}
                              />
                            ) : (
                              <Box sx={{ 
                                bgcolor:'#d32f2f', 
                                color:'#fff', 
                                px:1.2, 
                                py:.8, 
                                borderRadius:1.6,
                                textAlign: 'center'
                              }}>
                                <Typography variant="body2">❌ Error: URL de imagen no disponible</Typography>
                                <Typography variant="caption">Archivo: {(m as any).file}</Typography>
                                <Typography variant="caption" sx={{ display: 'block', mt: 0.5 }}>
                                  Mensaje ID: {m.id}
                                </Typography>
                                {/* Debug adicional */}
                                <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: '#ffcc80' }}>
                                  Debug - Tipo: {(m as any).type || 'undefined'}
                                </Typography>
                                <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: '#ffcc80' }}>
                                  Debug - URL: {(m as any).url || 'undefined'}
                                </Typography>
                                <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: '#ffcc80' }}>
                                  Debug - Caption: {(m as any).caption || 'undefined'}
                                </Typography>
                              </Box>
                            )}
                            
                            {/* Mostrar caption si está disponible */}
                            {(() => {
                              console.log('=== RENDERIZANDO CAPTION ===');
                              console.log('Caption disponible:', (m as any).caption);
                              console.log('Caption tipo:', typeof (m as any).caption);
                              console.log('Caption longitud:', (m as any).caption ? (m as any).caption.length : 'undefined');
                              console.log('Caption trim:', (m as any).caption ? (m as any).caption.trim() : 'undefined');
                              console.log('Condición caption:', (m as any).caption && (m as any).caption.trim());
                              console.log('==========================');
                              
                              return (m as any).caption && (m as any).caption.trim() ? (
                                <Box sx={{ mt: 0.8 }}>
                                  <Box sx={{ bgcolor:'#102a1f', color:'#fff', px:1.2, py:.8, borderRadius:1.6 }}>
                                    <Typography variant="body2" sx={{ whiteSpace:'pre-wrap' }}>{(m as any).caption}</Typography>
                                  </Box>
                                </Box>
                              ) : (
                                <Box sx={{ mt: 0.8, textAlign: 'center' }}>
                                  <Typography variant="caption" sx={{ color: '#ff9800', fontStyle: 'italic' }}>
                                    ⚠️ Sin texto asociado
                                  </Typography>
                                </Box>
                              );
                            })()}
                            
                            {/* Separador visual si es reverso */}
                            {(m as any).file && (m as any).file.toLowerCase().includes('reverso') && (
                              <Box sx={{ mt: 1.5, textAlign: 'center' }}>
                                <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)', '&::before, &::after': { borderColor: 'rgba(255,255,255,0.2)' } }}>
                                  <Chip label="DNI COMPLETO" size="small" sx={{ bgcolor: '#1976D2', color: 'white', fontWeight: 700 }} />
                                </Divider>
                              </Box>
                            )}
                          </Box>
                        ) : (m as any).type === 'pdf' ? (
                          <Box sx={{ maxWidth:'78%', bgcolor:'#102a1f', color:'#fff', px:1.2, py:.8, borderRadius:1.6 }}>
                            <Typography variant="body2" sx={{ mb: .5 }}>Documento PDF</Typography>
                            <Button variant="outlined" size="small" onClick={()=>window.open((m as any).url, '_blank')}>Abrir</Button>
                            {(m as any).caption && (
                              <Typography variant="caption" sx={{ display:'block', mt:.5, color:'#9ec9b5' }}>{(m as any).caption}</Typography>
                            )}
                          </Box>
                        ) : null}
                      </Box>
                    ))
                  )}
                </Box>
                {isCommandMode && filteredCommands.length > 0 && (
                  <Paper elevation={6} sx={{
                    position:'absolute',
                    left: 12,
                    right: 120,
                    bottom: 78,
                    bgcolor:'#0f1b22',
                    border: '1px solid #173040',
                    borderRadius: '12px',
                    boxShadow: '0 10px 30px rgba(0,0,0,.45)',
                    maxHeight: 220,
                    overflowY: 'auto',
                    zIndex: 5
                  }}>
                    <List dense disablePadding>
                      {filteredCommands.map((c) => (
                        <ListItemButton key={c.cmd} onClick={() => setMobileText(c.cmd + ' ')} sx={{
                          py: 1,
                          '&:hover': { backgroundColor: '#13222b' }
                        }}>
                          <ListItemText primary={c.cmd} secondary={c.desc} primaryTypographyProps={{ sx:{ color:'#00ff88', fontWeight:800 } }} secondaryTypographyProps={{ sx:{ color:'#9ec9b5' } }} />
                        </ListItemButton>
                      ))}
                    </List>
                  </Paper>
                )}
                <Box sx={{ position:'absolute', bottom:0, left:0, right:0, bgcolor:'#0f1b22', p:1.2, display:'flex', gap:1, zIndex:1 }}>
                  
                  <TextField
                    value={mobileText}
                    onChange={(e)=>setMobileText(e.target.value)}
                    placeholder={showCommandError ? "❌ Comando no válido" : "Escribe aquí..."}
                    fullWidth
                    size="small"
                    error={showCommandError}
                    helperText=""
                    sx={{
                      bgcolor: showCommandError ? '#fff5f5' : '#ffffff',
                      borderRadius: '12px',
                      transition: 'all 0.3s ease',
                      '& .MuiOutlinedInput-notchedOutline': { 
                        borderColor: showCommandError ? '#d32f2f' : 'transparent',
                        borderWidth: showCommandError ? '3px' : '1px'
                      },
                      '& .MuiFormHelperText-root': {
                        color: '#d32f2f',
                        fontSize: '0.75rem',
                        margin: '4px 0 0 0',
                        fontWeight: 600
                      },
                      '& .MuiInputBase-input': {
                        color: showCommandError ? '#d32f2f' : '#000000'
                      }
                    }}
                  />
                  
                  {/* Botón de prueba para imágenes */}
                  <Button 
                    size="small" 
                    variant="outlined" 
                    onClick={() => {
                      const testImageMessage = {
                        id: `test-img-${Date.now()}`,
                        text: '',
                        who: 'bot' as const,
                        at: Date.now(),
                        type: 'image',
                        url: 'https://via.placeholder.com/400x300/1976D2/FFFFFF?text=IMAGEN+DE+PRUEBA',
                        caption: 'DNI: 75807865\nNombre: JUAN PEREZ GARCIA\nFecha: 15/03/1985\nDirección: AV. AREQUIPA 123, LIMA',
                        file: 'test-image.jpg'
                      };
                      setMobileMessages(prev => [...prev, testImageMessage]);
                      console.log('✅ Mensaje de imagen de prueba agregado:', testImageMessage);
                    }}
                    sx={{ 
                      bgcolor: '#ff9800', 
                      color: '#fff', 
                      borderColor: '#ff9800',
                      '&:hover': { bgcolor: '#f57c00' }
                    }}
                  >
                    🧪 Test Imagen
                  </Button>
                  
                  {/* Botón de prueba para DNI completo */}
                  <Button 
                    size="small" 
                    variant="outlined" 
                    onClick={() => {
                      const testDniMessage = {
                        id: `test-dni-${Date.now()}`,
                        text: '',
                        who: 'bot' as const,
                        at: Date.now(),
                        type: 'image',
                        url: 'https://via.placeholder.com/400x300/1976D2/FFFFFF?text=DNI+ANVERSO',
                        caption: 'DNI: 75807865\nNombre: JUAN PEREZ GARCIA\nFecha: 15/03/1985\nDirección: AV. AREQUIPA 123, LIMA\nEstado: ACTIVO\nUbigeo: 150101',
                        file: 'WEB-101_20250818_182924_352746_anverso.jpg'
                      };
                      setMobileMessages(prev => [...prev, testDniMessage]);
                      console.log('✅ Mensaje de DNI de prueba agregado:', testDniMessage);
                    }}
                    sx={{ 
                      bgcolor: '#4caf50', 
                      color: '#fff', 
                      borderColor: '#4caf50',
                      '&:hover': { bgcolor: '#388e3c' }
                    }}
                  >
                    🆔 Test DNI
                  </Button>
                  
                  {/* Botón de captura automática */}
                  <Button 
                    size="small" 
                    variant="outlined" 
                    onClick={() => {
                      // Simular captura automática de respuesta del bot
                      const now = Date.now();
                      
                      // 1. Mensaje de texto con información
                      const textMessage = {
                        id: `text-${now}`,
                        text: 'DNI: 75807865\nNombre: JUAN PEREZ GARCIA\nFecha: 15/03/1985\nDirección: AV. AREQUIPA 123, LIMA\nEstado: ACTIVO\nUbigeo: 150101',
                        who: 'bot' as const,
                        at: now
                      };
                      
                      // 2. Imagen del DNI
                      const imageMessage = {
                        id: `img-${now}`,
                        text: '',
                        who: 'bot' as const,
                        at: now + 100,
                        type: 'image',
                        url: 'https://via.placeholder.com/400x300/1976D2/FFFFFF?text=DNI+ANVERSO',
                        caption: 'DNI: 75807865\nNombre: JUAN PEREZ GARCIA\nFecha: 15/03/1985\nDirección: AV. AREQUIPA 123, LIMA\nEstado: ACTIVO\nUbigeo: 150101',
                        file: 'WEB-101_20250818_182924_352746_anverso.jpg'
                      };
                      
                      // 3. PDF del DNI
                      const pdfMessage = {
                        id: `pdf-${now}`,
                        text: '',
                        who: 'bot' as const,
                        at: now + 200,
                        type: 'pdf',
                        url: 'https://via.placeholder.com/400x300/FF5722/FFFFFF?text=PDF+DNI',
                        caption: 'Documento PDF del DNI 75807865',
                        file: 'DNI_75807865.pdf'
                      };
                      
                      setMobileMessages(prev => [...prev, textMessage, imageMessage, pdfMessage]);
                      console.log('✅ Captura automática simulada completada');
                    }}
                    sx={{ 
                      bgcolor: '#9c27b0', 
                      color: '#fff', 
                      borderColor: '#9c27b0',
                      '&:hover': { bgcolor: '#7b1fa2' }
                    }}
                  >
                    🔄 Captura Auto
                  </Button>
                  <IconButton onClick={async()=>{
                    const text = mobileText.trim();
                    if(!text) return;
                    
                    // Validar si es un comando válido - SOLO comandos EXACTOS de la lista se envían
                    if (!isValidCommand(text)) {
                      // Encontrar comandos similares para ayudar al usuario
                      const similarCommands = mobileCommands.filter(cmd => {
                        const cmdLower = cmd.cmd.toLowerCase();
                        const textLower = text.toLowerCase();
                        return cmdLower.includes(textLower.slice(1)) || textLower.includes(cmdLower.slice(1));
                      }).slice(0, 3); // Máximo 3 comandos similares
                      
                      let errorText = `❌ Comando inválido: "${text}"\n\n`;
                      errorText += `Solo se permiten comandos EXACTOS de la lista.\n\n`;
                      
                      if (similarCommands.length > 0) {
                        errorText += `💡 Comandos similares disponibles:\n`;
                        similarCommands.forEach(cmd => {
                          errorText += `• ${cmd.cmd} - ${cmd.desc}\n`;
                        });
                      } else {
                        errorText += `💡 Escribe "/" para ver todos los comandos disponibles.`;
                      }
                      
                      const errorMsg = { 
                        id: String(Date.now()), 
                        text: errorText, 
                        who: 'bot' as const, 
                        at: Date.now() 
                      };
                      setMobileMessages(prev=>[...prev, errorMsg]);
                      setMobileText('');
                      
                      // Auto-eliminar mensaje de error después de 5 segundos
                      setTimeout(() => {
                        setMobileMessages(prev => prev.filter(m => m.id !== errorMsg.id));
                      }, 5000);
                      
                      return;
                    }
                    
                    const msg = { id: String(Date.now()), text, who: 'yo' as const, at: Date.now() };
                    setMobileMessages(prev=>[...prev, msg]);
                    setMobileText('');
                    
                    // Crear ID único para la consulta
                    const consultaId = String(Date.now());
                    
                    // Agregar nueva consulta al historial con clasificación mejorada
                    const nuevaConsulta = {
                      id: consultaId,
                      tipo: text.startsWith('/dni') ? 'RENIEC' : 
                            text.startsWith('/acta') ? 'ACTAS' :
                            text.startsWith('/mpfn') || text.startsWith('/ant') || text.startsWith('/rq') || text.startsWith('/denuncias') || text.startsWith('/detenciones') ? 'DELITOS' :
                            text.startsWith('/sunarp') || text.startsWith('/pla') || text.startsWith('/tive') || text.startsWith('/biv') || text.startsWith('/seeker') ? 'SUNARP/VEHICULAR' :
                            text.startsWith('/tel') || text.startsWith('/bitel') || text.startsWith('/claro') ? 'TELEFONÍA' :
                            text.startsWith('/ag') || text.startsWith('/hogar') || text.startsWith('/fam') || text.startsWith('/tra') || text.startsWith('/sunedu') ? 'FAMILIARES/ESTUDIOS' :
                            text.startsWith('/afp') || text.startsWith('/finan') || text.startsWith('/sbs') || text.startsWith('/co') || text.startsWith('/dir') || text.startsWith('/sunat') || text.startsWith('/trabajadores') || text.startsWith('/sueldos') ? 'FINANCIERO' :
                            text.startsWith('/cedula') || text.startsWith('/dniarg') || text.startsWith('/rut') || text.startsWith('/nmv') || text.startsWith('/nmb') ? 'EXTRANJEROS' :
                            text.startsWith('/cert') ? 'CERTIFICADOS' :
                            text.startsWith('/donate') ? 'DONACIONES' :
                            text.startsWith('/mtc') || text.startsWith('/licencia') ? 'TRANSPORTE' :
                            'CONSULTA GENERAL',
                      comando: text,
                      estado: 'pendiente' as const,
                      fecha: new Date().toLocaleString('es-PE'),
                      resultado: 'Enviando consulta...',
                      timestamp: Date.now(),
                      tiempoRestante: 30 * 60, // 30 minutos en segundos para Mis Consultas
                      mensajesRelacionados: [msg.id] // Guardar IDs de mensajes relacionados
                    };
                    setConsultas(prev => [nuevaConsulta, ...prev]);
                    
                    // AUTO-ELIMINAR consulta del Móvil Pro después de 5 minutos
                    setTimeout(() => {
                      // Eliminar mensaje del chat del Móvil Pro
                      setMobileMessages(prev => prev.filter(m => m.id !== msg.id));
                      
                      // Buscar respuestas relacionadas para incluirlas en Mis Consultas
                      const respuestasRelacionadas = mobileMessages.filter(m => 
                        m.who === 'bot' && m.at > msg.at
                      );
                      
                      // Actualizar estado de la consulta en Mis Consultas
                      setConsultas(prev => prev.map(c => 
                        c.id === consultaId 
                          ? { 
                              ...c, 
                              estado: 'completado', 
                              resultado: respuestasRelacionadas.length > 0 
                                ? `${respuestasRelacionadas.length} respuesta(s) recibida(s) - Transferida a Mis Consultas`
                                : 'Sin respuesta - Transferida a Mis Consultas',
                              respuestas: respuestasRelacionadas,
                              fechaCompletado: new Date().toLocaleString('es-PE')
                            }
                          : c
                      ));
                      
                      console.log(`Consulta "${text}" auto-eliminada del Móvil Pro y transferida a Mis Consultas con ${respuestasRelacionadas.length} respuestas`);
                    }, 5 * 60 * 1000); // 5 minutos
                    // Iniciar temporizador de respuesta pendiente (10s)
                    if (pendingRef.current.timerId) clearTimeout(pendingRef.current.timerId);
                    pendingRef.current.active = true;
                    pendingRef.current.baseline = seenIdsRef.current.size;
                    pendingRef.current.startAt = Date.now();
                    
                    // Preferir PDF para ciertos comandos, múltiples archivos para DNI virtual
                    const pdfCommands = ['/seeker','/dnif','/dnifd','/actanpdf','/actampdf','/actadpdf','/mpfnpdf','/antpdf','/antpenal','/antpol','/antjud','/rqpdf','/rqvpdf','/tivep','/sunarpdf','/denuncias','/c4','/c4w','/c4t','/licencia'];
                    const multiFileCommands = ['/dnivir', '/dnid', '/dnidf', '/dnive'];
                    const textCommands = ['/placap']; // Comandos que retornan solo texto
                    const extranjerosCommands = ['/cedulav', '/cedulab', '/cedulae', '/nmv', '/nmb']; // Comandos de extranjeros
                    const telefonoCommands = ['/tel', '/telp', '/bitel', '/claro']; // Comandos de telefonía
                    const familiarCommands = ['/ag', '/hogar', '/fam', '/tra', '/sunedu']; // Comandos de familiares/estudios
                    const financieroCommands = ['/afp', '/finan', '/sbs', '/co', '/dir', '/sunat', '/trabajadores', '/sueldos']; // Comandos financieros
                    
                    preferRef.current = pdfCommands.some(c => text.startsWith(c)) ? 'pdf' : 
                                     multiFileCommands.some(c => text.startsWith(c)) ? 'multi' : 
                                     textCommands.some(c => text.startsWith(c)) ? 'text' : 
                                     extranjerosCommands.some(c => text.startsWith(c)) ? 'extranjeros' : 
                                     telefonoCommands.some(c => text.startsWith(c)) ? 'telefono' : 
                                     familiarCommands.some(c => text.startsWith(c)) ? 'familiar' : 
                                     financieroCommands.some(c => text.startsWith(c)) ? 'financiero' : '';
                    
                    // Timeout más agresivo para respuestas rápidas (10 segundos en lugar de 20)
                    pendingRef.current.timerId = window.setTimeout(() => {
                      if (pendingRef.current.active && seenIdsRef.current.size === pendingRef.current.baseline) {
                        const fallback = {
                          id: `fallback-${Date.now()}`,
                          text: 'No se encontró información o el bot no respondió a tiempo.',
                          who: 'bot' as const,
                          at: Date.now()
                        };
                        setMobileMessages(prev => [...prev, fallback]);
                        pendingRef.current.active = false;
                        pendingRef.current.timerId = null;
                        // NO limpiar preferRef.current aquí para mantener la preferencia durante el polling
                      }
                    }, 10000); // Reducido de 20s a 10s
                    
                    // Acelerar polling inmediatamente para respuestas más rápidas
                    pollDelayRef.current = 200; // Muy rápido al inicio
                    setTimeout(()=>{ pollDelayRef.current = 500; }, 5000); // Moderado después de 5s
                    setTimeout(()=>{ pollDelayRef.current = 1000; }, 10000); // Normal después de 10s
                    
                    // DOBLE VERIFICACIÓN: Solo enviar al backend si es un comando válido
                    if (isValidCommand(text)) {
                      try {
                        const apiBase = (import.meta as any).env?.VITE_API_URL || 'http://localhost:4000';
                        console.log('Enviando comando al backend:', { consulta: text, user_id: mobileUserId, chat_id: mobileUserId });
                        
                        // ENVÍO REAL AL BOT OBJETIVO - Capturar respuestas reales
                        console.log('🚀 Enviando comando real al bot objetivo:', text);
                        
                        try {
                          // 1. ENVIAR COMANDO AL BACKEND con timeout más corto
                          const response = await axios.post(`${apiBase}/api/telethon/enviar`, { 
                            consulta: text, 
                            user_id: mobileUserId, 
                            chat_id: mobileUserId 
                          }, {
                            timeout: 5000 // Timeout de 5 segundos para envío
                          });
                          console.log('✅ Comando enviado exitosamente al backend:', response.data);
                          
                          // 2. CONFIGURAR PREFERENCIA SEGÚN EL COMANDO
                          const command = text.split(' ')[0].toLowerCase();
                          if (command === '/seeker' || command === '/dnif' || command === '/dnifd' || command === '/actanpdf' || command === '/actampdf' || command === '/actadpdf' || command === '/mpfnpdf' || command === '/antpdf' || command === '/antpenal' || command === '/antpol' || command === '/antjud' || command === '/rqpdf' || command === '/rqvpdf' || command === '/tivep' || command === '/sunarpdf' || command === '/denuncias' || command === '/c4' || command === '/c4w' || command === '/c4t' || command === '/licencia') {
                            preferRef.current = 'pdf';
                          } else if (command === '/dnivir' || command === '/dnid' || command === '/dnidf' || command === '/dnive') {
                            preferRef.current = 'multi';
                          } else if (command === '/placap') {
                            preferRef.current = 'text';
                          } else if (command === '/cedulav' || command === '/cedulab' || command === '/cedulae' || command === '/nmv' || command === '/nmb') {
                            preferRef.current = 'extranjeros';
                          } else if (command === '/tel' || command === '/telp' || command === '/bitel' || command === '/claro') {
                            preferRef.current = 'telefono';
                          } else if (command === '/ag' || command === '/hogar' || command === '/fam' || command === '/tra' || command === '/sunedu') {
                            preferRef.current = 'familiar';
                          } else if (command === '/afp' || command === '/finan' || command === '/sbs' || command === '/co' || command === '/dir' || command === '/sunat' || command === '/trabajadores' || command === '/sueldos') {
                            preferRef.current = 'financiero';
                          } else {
                            preferRef.current = '';
                          }
                          
                          console.log('🎯 Preferencia configurada:', preferRef.current);
                          
                          // 3. CONFIGURAR POLLING Y TIMEOUT
                          pendingRef.current = { 
                            active: true, 
                            baseline: seenIdsRef.current.size, 
                            timerId: null,
                            startAt: Date.now()
                          };
                          
                          // Polling ultra rápido después de enviar (100ms)
                          pollDelayRef.current = 100;
                          
                          // Timeout de respuesta más agresivo (8 segundos)
                          const timeoutId = setTimeout(() => {
                            if (pendingRef.current.active) {
                              const timeoutMsg = { 
                                id: String(Date.now()), 
                                text: 'No se encontró información o el bot no respondió a tiempo.', 
                                who: 'bot' as const, 
                                at: Date.now() 
                              };
                              setMobileMessages(prev=>[...prev, timeoutMsg]);
                              pendingRef.current = { active: false, baseline: 0, timerId: null, startAt: 0 };
                              // NO limpiar preferRef.current aquí para mantener la preferencia durante el polling
                              pollDelayRef.current = 1000; // Volver a polling normal
                              
                              // Actualizar estado de la consulta
                              setConsultas(prev => prev.map(c => 
                                c.id === consultaId 
                                  ? { 
                                      ...c, 
                                      estado: 'timeout', 
                                      resultado: 'Sin respuesta del bot objetivo',
                                      fechaCompletado: new Date().toLocaleString('es-PE')
                                    }
                                  : c
                              ));
                            }
                          }, 8000); // Reducido de 20s a 8s
                          
                        } catch (backendError) {
                          console.error('❌ Error enviando comando al backend:', backendError);
                          const errorMsg = { 
                            id: String(Date.now()), 
                            text: 'Error al enviar el comando al bot objetivo. Inténtalo de nuevo.', 
                            who: 'bot' as const, 
                            at: Date.now() 
                          };
                          setMobileMessages(prev=>[...prev, errorMsg]);
                          
                          // Actualizar estado de la consulta
                          setConsultas(prev => prev.map(c => 
                            c.id === consultaId 
                              ? { 
                                  ...c, 
                                  estado: 'error', 
                                  resultado: 'Error al enviar comando',
                                  fechaCompletado: new Date().toLocaleString('es-PE')
                                }
                              : c
                          ));
                        }
                        
                        // Disparo de fetch inmediato para minimizar latencia
                        try {
                          console.log('Haciendo fetch inmediato con prefer:', preferRef.current);
                          const r = await axios.get(`${apiBase}/api/telethon/mensajes`, { 
                            params: { 
                              user_id: mobileUserId, 
                              sinceMs: lastAtRef.current, 
                              prefer: preferRef.current 
                            },
                            timeout: 3000 // Timeout corto para fetch inmediato
                          });
                          console.log('Respuesta del fetch inmediato:', r.data);
                          
                          const items = Array.isArray(r.data) ? r.data : [];
                          if(items.length){
                            console.log('Procesando', items.length, 'items del fetch inmediato');
                            noMsgCountRef.current = 0;
                            // Usar la misma lógica de mapeo que el polling principal
                            let mapped = items.map((it:any)=>{
                              const ts = Number(it.at)||Date.now();
                              if(it.type === 'text') {
                                const baseId = `txt:${ts}`;
                                return { id: baseId, text: String(it.text||'').trim(), who: 'bot' as const, at: ts };
                              }
                              if(it.type === 'image') {
                                const fullUrl = it.url?.startsWith('/') ? `${apiBase}${it.url}` : it.url;
                                const baseId = `img:${it.file}`;
                                console.log('Procesando imagen (fetch inmediato):', { file: it.file, caption: it.caption, url: fullUrl });
                                
                                // Asegurar que la imagen tenga toda la información necesaria
                                const imageMessage = {
                                  id: baseId,
                                  text: '', // Las imágenes no tienen texto
                                  who: 'bot' as const,
                                  at: ts,
                                  type: 'image',
                                  url: fullUrl,
                                  caption: it.caption || '',
                                  file: it.file // Mantener referencia al archivo original
                                };
                                
                                console.log('Mensaje de imagen procesado (fetch inmediato):', imageMessage);
                                return imageMessage;
                              }
                              if(it.type === 'pdf') {
                                const fullUrl = it.url?.startsWith('/') ? `${apiBase}${it.url}` : it.url;
                                const baseId = `pdf:${it.file}`;
                                return { id: baseId, text: '', who: 'bot', at: ts, type: 'pdf', url: fullUrl } as any;
                              }
                              const baseId = `unk:${it.file||ts}`;
                              return { id: baseId, text: '', who: 'bot' as const, at: ts };
                            });
                            
                            // Aplicar filtro de preferencia si es necesario
                            if (preferRef.current === 'pdf' && pendingRef.current.startAt) {
                              const pdfs = mapped.filter((m:any)=>m.type==='pdf' && m.at >= (pendingRef.current.startAt - 1000));
                              if (pdfs.length) {
                                const lastPdf = pdfs.sort((a:any,b:any)=>a.at-b.at)[pdfs.length-1];
                                mapped = [lastPdf];
                              } else {
                                mapped = [];
                              }
                            }
                            
                            // Si estamos esperando múltiples archivos (como /dnivir), agrupar anverso y reverso
                            if (preferRef.current === 'multi' && pendingRef.current.startAt) {
                              console.log('=== PROCESANDO COMANDO MULTI ===');
                              console.log('startAt:', pendingRef.current.startAt);
                              console.log('mapped antes del filtro:', mapped);
                              
                              // Para comandos multi como /dnivir, NO filtrar nada - mostrar todo
                              console.log('Comando MULTI detectado (/dnivir) - mostrando TODOS los items sin filtros');
                              console.log('TODOS los items disponibles:', mapped);
                              
                              // Solo ordenar por tipo, pero NO filtrar por tiempo
                              if (mapped.length > 0) {
                                const sorted = mapped.sort((a:any, b:any) => {
                                  if (a.type === 'text') return -1;
                                  if (b.type === 'text') return 1;
                                  if (a.type === 'image' && b.type === 'image') {
                                    const aIsAnverso = a.file?.toLowerCase().includes('anverso');
                                    const bIsAnverso = b.file?.toLowerCase().includes('reverso');
                                    if (aIsAnverso && !bIsAnverso) return -1;
                                    if (!aIsAnverso && bIsAnverso) return 1;
                                  }
                                  return 0;
                                });
                                console.log('sorted después del ordenamiento:', sorted);
                                mapped = sorted;
                              }
                              
                              // IMPORTANTE: Para comandos multi, NO filtrar por tiempo
                              console.log('✅ Comando MULTI: Mostrando todas las imágenes sin filtros de tiempo');
                            } else {
                              // Para otros comandos, aplicar filtro de tiempo normal
                              if (pendingRef.current.startAt) {
                                const relevantItems = mapped.filter((m:any)=>m.at >= (pendingRef.current.startAt - 5000));
                                if (relevantItems.length > 0) {
                                  mapped = relevantItems;
                                }
                              }
                            }
                            
                            console.log('Mapped items para insertar:', mapped);
                            
                            // Insertar de inmediato deduplicando
                            setMobileMessages(prev=>{
                              const byId = new Map<string, any>();
                              for(const m of prev) byId.set(m.id, m);
                              for(const m of mapped) byId.set(m.id, m);
                              const combined = Array.from(byId.values()).sort((a,b)=>a.at - b.at);
                              seenIdsRef.current = new Set(combined.map(m=>m.id));
                              lastAtRef.current = Math.max(lastAtRef.current, ...mapped.map(m=>m.at));
                              if (pendingRef.current.active && seenIdsRef.current.size > pendingRef.current.baseline) {
                                if (pendingRef.current.timerId) clearTimeout(pendingRef.current.timerId);
                                pendingRef.current = { active: false, baseline: 0, timerId: null, startAt: 0 };
                                preferRef.current = '';
                                
                                // Actualizar estado de consultas pendientes a completado
                                setConsultas(prev => prev.map(consulta => {
                                  if (consulta.estado === 'pendiente' && consulta.resultado === 'Enviando consulta...') {
                                    return { ...consulta, estado: 'completado', resultado: 'Consulta completada exitosamente' };
                                  }
                                  return consulta;
                                }));
                              }
                              return combined;
                            });
                          } else {
                            console.log('No hay items en la respuesta del fetch inmediato');
                          }
                        } catch (fetchError) {
                          console.log('Error en fetch inmediato:', fetchError);
                        }
                      } catch (e:any) {
                        console.log('Error al enviar comando:', e);
                        const errText = 'No se pudo enviar. Verifica el backend.';
                        setMobileMessages(prev=>[...prev, { id: String(Date.now()+1), text: errText, who: 'bot', at: Date.now()+1 }]);
                      }
                    }
                  }} sx={{ bgcolor:'#0A57FF', color:'#fff', borderRadius:'12px', px:2, '&:hover':{ bgcolor:'#0847D3' } }}>Enviar</IconButton>
                </Box>
              </Box>
            </Box>
          ) : panelOpen === 'Mi Billetera' ? (
            <Box sx={{ maxWidth: 1080, width: '100%', mx: 'auto' }}>
              <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #eef0f4', bgcolor:'#ffffff' }}>
                <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>Mi Billetera</Typography>
                  <Button variant="contained" color="secondary">Enviar comprobante</Button>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color:'#888' }}>Código de usuario</Typography>
                    <Typography variant="body2">UC00510234</Typography>
                  </Box>
                  <Box sx={{ display:'flex', alignItems:'center', gap: 2 }}>
                    <Typography variant="h4" sx={{ fontWeight: 800 }}>$ 1.06</Typography>
                    <Button variant="contained" onClick={() => setRechargeOpen(true)}>Recargar</Button>
                  </Box>
                </Box>
              </Paper>

              <Paper elevation={0} sx={{ mt: 2, borderRadius: 2, border: '1px solid #eef0f4', overflow:'hidden' }}>
                <Box sx={{ px:2, py:1, bgcolor:'#9c27b0', color:'#fff', fontWeight:800 }}>Movimientos</Box>
                <Box sx={{ p:2 }}>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <Box key={i} sx={{ py:1.5 }}>
                      <Typography variant="subtitle2" sx={{ color:'#9c27b0', fontWeight:800 }}>MAX PLATINO PERFIL</Typography>
                      <Typography variant="caption" sx={{ color:'#666' }}>Cod. producto: ITCOD{100000+i}</Typography><br/>
                      <Typography variant="caption" sx={{ color:'#666' }}>Fecha: {new Date().toLocaleString()}</Typography>
                      <Box sx={{ float:'right', mt:-4 }}>
                        <Typography variant="body2" sx={{ color: i%2? '#d32f2f':'#2e7d32', fontWeight:800 }}>{i%2? '- $ 1.36' : '$ 4.10'}</Typography>
                      </Box>
                      <Divider sx={{ mt:1.5 }} />
                    </Box>
                  ))}
                </Box>
              </Paper>
            </Box>
          ) : panelOpen === 'Mis Compras' ? (
            <Box sx={{ maxWidth: 900, width: '100%', mx: 'auto' }}>
              <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid #eef0f4', bgcolor:'#ffffff' }}>
                <Typography variant="h6" sx={{ fontWeight: 900, mb: 2 }}>Mis Compras</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap: 1 }}>
                      <Box>
                        <Typography variant="overline" sx={{ color:'#6b7a8a', letterSpacing: '.08em' }}>ID de usuario</Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>USR-000123</Typography>
                      </Box>
                      <IconButton onClick={() => window.open((import.meta as any).env?.VITE_TELEGRAM_URL || 'https://t.me/bmrx', '_blank')} sx={{
                        bgcolor:'#229ED933', color:'#229ED9', border: '1px solid #229ED955',
                        '&:hover': { bgcolor:'#229ED944' }
                      }} aria-label="Soporte Telegram">
                        <TelegramIcon />
                      </IconButton>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="overline" sx={{ color:'#6b7a8a', letterSpacing: '.08em' }}>Fecha de registro</Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>{new Date().toLocaleDateString('es-PE')}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="overline" sx={{ color:'#6b7a8a', letterSpacing: '.08em' }}>Tipo de plan</Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>BÁSICO</Typography>
                  </Grid>
                </Grid>
                <Divider sx={{ my: 3 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>Compras recientes</Typography>
                <Grid container spacing={2}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Grid key={i} item xs={12} md={6}>
                      <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, position:'relative' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Producto #{i+1}</Typography>
                        <Typography variant="body2" sx={{ color:'#666' }}>Fecha: {new Date().toLocaleDateString('es-PE')}</Typography>
                        <Typography variant="body2" sx={{ color:'#2e7d32', fontWeight: 800, mt: .5 }}>S/. {(10 + i * 5).toFixed(2)}</Typography>
                        <Box onClick={() => openTelegramSupport(`Soporte pedido #ORD-000${i+1}`)} sx={{ display:'flex', alignItems:'center', gap:1, mt: 1, cursor:'pointer' }}>
                          <TelegramIcon sx={{ color:'#229ED9' }} />
                          <Typography variant="caption" sx={{ color:'#229ED9', fontWeight: 700 }}>Soporte</Typography>
                        </Box>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            </Box>
          ) : panelOpen === 'Mis Consultas' ? (
            <Box sx={{ maxWidth: 1200, width: '100%', mx: 'auto' }}>
              <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid #eef0f4', bgcolor:'#ffffff' }}>
                <Typography variant="h6" sx={{ fontWeight: 900, mb: 2 }}>Mis Consultas</Typography>
                <Typography variant="body2" sx={{ color: '#666', mb: 3 }}>Historial de todas las consultas realizadas en la plataforma</Typography>
                
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap: 1 }}>
                      <Box>
                        <Typography variant="overline" sx={{ color:'#6b7a8a', letterSpacing: '.08em' }}>Usuario</Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>USR-000123</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button variant="outlined" size="small" onClick={() => window.open((import.meta as any).env?.VITE_TELEGRAM_URL || 'https://t.me/bmrx', '_blank')}>
                          <TelegramIcon sx={{ mr: 1 }} />
                          Soporte
                        </Button>
                        <Button variant="contained" size="small" onClick={() => window.open('mailto:soporte@vigilia.com', '_blank')}>
                          <img src="https://upload.wikimedia.org/wikipedia/commons/4/4e/Mail_%28iOS%29.svg" alt="Email" style={{ width: 16, marginRight: 8 }} />
                          Email
                        </Button>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
                
                <Divider sx={{ my: 3 }} />
                
                {/* Filtros */}
                <Box sx={{ mb: 3 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={4}>
                      <TextField
                        select
                        label="Tipo de consulta"
                        size="small"
                        fullWidth
                        defaultValue="todos"
                      >
                        <MenuItem value="todos">Todas las consultas</MenuItem>
                        <MenuItem value="dni">DNI/RENIEC</MenuItem>
                        <MenuItem value="vehiculos">Vehículos</MenuItem>
                        <MenuItem value="sunarp">SUNARP</MenuItem>
                        <MenuItem value="sunat">SUNAT</MenuItem>
                        <MenuItem value="financiero">Financiero</MenuItem>
                        <MenuItem value="estudios">Estudios</MenuItem>
                        <MenuItem value="telefonia">Telefonía</MenuItem>
                        <MenuItem value="familiares">Familiares</MenuItem>
                        <MenuItem value="certificados">Certificados</MenuItem>
                        <MenuItem value="delitos">Delitos</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        select
                        label="Estado"
                        size="small"
                        fullWidth
                        defaultValue="todos"
                      >
                        <MenuItem value="todos">Todos los estados</MenuItem>
                        <MenuItem value="completado">Completado</MenuItem>
                        <MenuItem value="pendiente">Pendiente</MenuItem>
                        <MenuItem value="error">Error</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        label="Buscar consulta"
                        size="small"
                        fullWidth
                        placeholder="Buscar por DNI, placa, RUC..."
                      />
                    </Grid>
                  </Grid>
                </Box>
                
                {/* Lista de consultas */}
                <Box>
                  {consultas.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>No hay consultas activas</Typography>
                      <Typography variant="body2" sx={{ color: '#999' }}>
                        Las consultas del Móvil Pro se transfieren aquí después de 5 minutos
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#999' }}>
                        Se mantienen visibles por 30 minutos con temporizador
                      </Typography>
                    </Box>
                  ) : (
                    <Grid container spacing={2}>
                      {consultas.map((consulta) => {
                      const estadoColor = consulta.estado === 'completado' ? '#2e7d32' : consulta.estado === 'pendiente' ? '#ed6c02' : '#d32f2f';
                      const estadoBg = consulta.estado === 'completado' ? '#e8f5e8' : consulta.estado === 'pendiente' ? '#fff4e5' : '#ffebee';
                      
                      // Calcular tiempo restante en formato mm:ss
                      const minutos = Math.floor(consulta.tiempoRestante / 60);
                      const segundos = consulta.tiempoRestante % 60;
                      const tiempoFormato = `${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`;
                      
                      // Color del temporizador según tiempo restante
                      const timerColor = consulta.tiempoRestante > 10 * 60 ? '#2e7d32' : consulta.tiempoRestante > 5 * 60 ? '#ed6c02' : '#d32f2f';
                      
                      return (
                        <Grid key={consulta.id} item xs={12}>
                          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, position:'relative', '&:hover': { boxShadow: 2 } }}>
                            <Grid container spacing={2} alignItems="center">
                              <Grid item xs={12} sm={2}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1976D2' }}>{consulta.tipo}</Typography>
                                <Typography variant="caption" sx={{ color: '#666', fontFamily: 'monospace' }}>{consulta.comando}</Typography>
                              </Grid>
                              <Grid item xs={12} sm={2}>
                                <Box sx={{ 
                                  display: 'inline-block', 
                                  px: 1.5, 
                                  py: 0.5, 
                                  borderRadius: 1, 
                                  bgcolor: estadoBg, 
                                  color: estadoColor,
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  textTransform: 'uppercase'
                                }}>
                                  {consulta.estado}
                                </Box>
                              </Grid>
                              <Grid item xs={12} sm={2}>
                                <Typography variant="body2" sx={{ color: '#666' }}>{consulta.fecha}</Typography>
                              </Grid>
                              <Grid item xs={12} sm={2}>
                                <Typography variant="body2" sx={{ color: '#333' }}>{consulta.resultado}</Typography>
                                {consulta.respuestas && consulta.respuestas.length > 0 && (
                                  <Typography variant="caption" sx={{ color: '#1976D2', fontWeight: 600 }}>
                                    📱 {consulta.respuestas.length} respuesta(s) del Móvil Pro
                                  </Typography>
                                )}
                                {consulta.fechaCompletado && (
                                  <Typography variant="caption" sx={{ color: '#666', display: 'block', mt: 0.5 }}>
                                    Transferida: {consulta.fechaCompletado}
                                  </Typography>
                                )}
                              </Grid>
                              <Grid item xs={12} sm={2}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
                                  <Typography variant="caption" sx={{ color: '#666', fontWeight: 600 }}>Tiempo restante</Typography>
                                  <Box sx={{ 
                                    display: 'inline-block', 
                                    px: 1.5, 
                                    py: 0.5, 
                                    borderRadius: 1, 
                                    bgcolor: '#f5f5f5', 
                                    color: timerColor,
                                    fontSize: '0.875rem',
                                    fontWeight: 700,
                                    fontFamily: 'monospace',
                                    border: `2px solid ${timerColor}`
                                  }}>
                                    {tiempoFormato}
                                  </Box>
                                </Box>
                              </Grid>
                              <Grid item xs={12} sm={2}>
                                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                                  <Button size="small" variant="outlined" onClick={() => {
                                    let detalles = `📋 DETALLES DE CONSULTA\n\n`;
                                    detalles += `🔍 Tipo: ${consulta.tipo}\n`;
                                    detalles += `💻 Comando: ${consulta.comando}\n`;
                                    detalles += `📅 Fecha: ${consulta.fecha}\n`;
                                    detalles += `📊 Estado: ${consulta.estado}\n`;
                                    detalles += `📝 Resultado: ${consulta.resultado}\n`;
                                    
                                    if (consulta.respuestas && consulta.respuestas.length > 0) {
                                      detalles += `\n📱 RESPUESTAS RECIBIDAS (${consulta.respuestas.length}):\n`;
                                      consulta.respuestas.forEach((resp, index) => {
                                        detalles += `\n${index + 1}. ${resp.text || 'Archivo/Imagen'}\n`;
                                        detalles += `   ⏰ ${new Date(resp.at).toLocaleString('es-PE')}\n`;
                                      });
                                    }
                                    
                                    if (consulta.fechaCompletado) {
                                      detalles += `\n🔄 Transferida a Mis Consultas: ${consulta.fechaCompletado}\n`;
                                    }
                                    
                                    alert(detalles);
                                  }}>
                                    Ver
                                  </Button>
                                  <Button size="small" variant="outlined" color="secondary" onClick={() => window.open((import.meta as any).env?.VITE_TELEGRAM_URL || 'https://t.me/bmrx', '_blank')}>
                                    <TelegramIcon sx={{ fontSize: 16 }} />
                                  </Button>
                                </Box>
                              </Grid>
                            </Grid>
                          </Paper>
                        </Grid>
                      );
                    })}
                    </Grid>
                  )}
                </Box>
                
                {/* Paginación */}
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                  <Pagination count={5} page={1} color="primary" />
                </Box>
              </Paper>
            </Box>
          ) : (
            <Typography variant="body1">Contenido del panel "{panelOpen}" (por implementar).</Typography>
          )}

          {/* Modal de Recarga */}
          <Dialog open={rechargeOpen} onClose={() => setRechargeOpen(false)} maxWidth="md" fullWidth>
            <Box sx={{ p: 2 }}>
              <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>Recargar</Typography>
                <IconButton onClick={() => setRechargeOpen(false)} aria-label="cerrar"><CloseIcon /></IconButton>
              </Box>
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>Elige tu plan</Typography>
                <Grid container spacing={1.5}>
                  {plans.map((p) => (
                    <Grid item xs={12} sm={6} md={4} key={p.id}>
                      <Paper
                        variant="outlined"
                        onClick={() => setSelectedPlanId(p.id)}
                        sx={{
                          p: 1.5,
                          borderRadius: 2,
                          cursor: 'pointer',
                          borderColor: selectedPlanId === p.id ? '#1976D2' : 'rgba(0,0,0,0.12)',
                          boxShadow: selectedPlanId === p.id ? '0 0 0 2px rgba(25,118,210,0.25)' : 'none'
                        }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{p.nombre}</Typography>
                        <Typography variant="body2" sx={{ color:'#666' }}>{p.tipo} · {p.duracion} días</Typography>
                        <Typography variant="h6" sx={{ mt: 0.5, fontWeight: 800 }}>
                          {useUsd ? `$ ${(p.precio / exchangeRate).toFixed(2)}` : `S/. ${p.precio.toFixed(2)}`}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Box>
              <Box sx={{ mt: 2, display:'flex', alignItems:'center', gap: 2, flexWrap:'wrap' }}>
                <TextField
                  placeholder="Mínimo S/.10 ó $10"
                  value={rechargeAmount}
                  onChange={(e)=>setRechargeAmount(e.target.value)}
                  size="small"
                  sx={{ minWidth: 280 }}
                />
                <Typography variant="body2">S/. Cambiar a $</Typography>
                <Checkbox checked={useUsd} onChange={(e)=>setUseUsd(e.target.checked)} />
                <Button variant="contained">Solicitar</Button>
              </Box>
              <Typography align="center" sx={{ color:'#e53935', mt: 2 }}>Tipo de cambio $ {exchangeRate.toFixed(2)}</Typography>
              <Grid container spacing={2} sx={{ mt: 2 }}>
                <Grid item xs={12} md={6}>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>Pasos para recargar</Typography>
                    <Typography variant="body2">1.- Ingresa el monto a recargar</Typography>
                    <Typography variant="body2">2.- Yapea, Plinea o Transferir el importe recargado</Typography>
                    <Typography variant="body2">3.- Enviar el recibo al +51942713570 para su verificación</Typography>
                    <Typography variant="body2">4.- Para mayor información contactar al +51942713570</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>Métodos de pago</Typography>
                    <Typography variant="subtitle2">Plin</Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>+51942713570</Typography>
                    <Typography variant="subtitle2">Paypal</Typography>
                    <Typography variant="body2">espinozadamascoro@example.com</Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Box>
          </Dialog>
        </Box>
      </Dialog>
    </DashboardLayout>
  );
};

export default UserPanel;


