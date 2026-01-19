import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Typography, TextField, Button, List, ListItem, ListItemText } from '@mui/material';
import MatrixBackground from '../components/MatrixBackground';
import axios from 'axios';

const ConsultasPanel: React.FC = () => {
  const [texto, setTexto] = useState('');
  const [cqs, setCqs] = useState<any[]>([]);

  const crearConsulta = async () => {
    if (!texto) return;
    try {
      const token = localStorage.getItem('token');
      // Crear CQ para canal WEB, asociada al usuario del token (el backend debería inferirlo por ahora simulado)
      const r = await axios.post('http://localhost:4000/api/consultas/web/crear', { payload: texto, costo: 1 }, { headers: { Authorization: `Bearer ${token}` } });
      setCqs([{ cq: r.data.cq, estado: 'PENDIENTE' }, ...cqs]);
      setTexto('');
    } catch {}
  };

  const refrescar = async () => {
    try {
      const updated = await Promise.all(cqs.map(async (c) => {
        const r = await axios.get(`http://localhost:4000/api/consultas/${c.cq}`);
        return r.data;
      }));
      setCqs(updated);
    } catch {}
  };

  useEffect(() => { const id = setInterval(refrescar, 3000); return () => clearInterval(id); });

  return (
    <Box sx={{ p: 3, position:'relative' }}>
      <MatrixBackground color="#00e0ff" opacity={0.06} />
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 800 }}>Consultas</Typography>

      <Card className="hybrid-morphism" sx={{ p: 2, mb: 3 }}>
        <Typography sx={{ mb: 1 }}>Búsqueda (crea CQ y envía vía relay)</Typography>
        <Box display="flex" gap={2}>
          <TextField fullWidth placeholder="Nombre / DNI / Texto de consulta" value={texto} onChange={e=>setTexto(e.target.value)} />
          <Button className="neomorphic-button" onClick={crearConsulta}>Consultar</Button>
        </Box>
      </Card>

      <Card className="ultra-glass">
        <CardContent>
          <Typography variant="h6" sx={{ mb: 1 }}>Mis consultas (últimos 30 min)</Typography>
          <List>
            {cqs.map(c => (
              <ListItem key={c.cq} divider>
                <ListItemText primary={`CQ: ${c.cq} — ${c.estado}`} secondary={`Creada: ${new Date(c.creadaEn || Date.now()).toLocaleString()}`} />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ConsultasPanel;



