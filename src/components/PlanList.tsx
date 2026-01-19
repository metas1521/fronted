import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import axios from 'axios';
import { buildApiUrl } from '../config/api';

type Plan = { id: number; nombre: string; precio: number; duracion: number; tipo: string };

const PlanList: React.FC = () => {
  const [planes, setPlanes] = useState<Plan[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [form, setForm] = useState<Omit<Plan, 'id'>>({ nombre: '', precio: 0, duracion: 30, tipo: 'BASICO' });

  const fetchPlanes = async () => {
    try {
      const r = await axios.get(buildApiUrl('/api/panel/planes'));
      setPlanes(r.data);
    } catch {}
  };

  useEffect(() => { fetchPlanes(); }, []);

  const onSave = async () => {
    try {
      if (editing) {
        await axios.put(buildApiUrl(`/api/panel/planes/${editing.id}`), form);
      } else {
        await axios.post(buildApiUrl('/api/panel/planes'), form);
      }
      setOpen(false); setEditing(null); setForm({ nombre: '', precio: 0, duracion: 30, tipo: 'BASICO' });
      fetchPlanes();
    } catch {}
  };

  const onDelete = async (id: number) => {
    try { await axios.delete(buildApiUrl(`/api/panel/planes/${id}`)); fetchPlanes(); } catch {}
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
        <Typography variant="h6">Planes</Typography>
        <Button variant="contained" onClick={() => { setOpen(true); setEditing(null); }}>Nuevo plan</Button>
      </Box>
      <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th align="left">Nombre</th>
            <th align="left">Precio</th>
            <th align="left">Duración (días)</th>
            <th align="left">Tipo</th>
            <th align="left">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {planes.map(p => (
            <tr key={p.id}>
              <td>{p.nombre}</td>
              <td>{p.precio}</td>
              <td>{p.duracion}</td>
              <td>{p.tipo}</td>
              <td>
                <IconButton size="small" onClick={() => { setEditing(p); setForm({ nombre: p.nombre, precio: p.precio, duracion: p.duracion, tipo: p.tipo }); setOpen(true); }}><EditIcon fontSize="small" /></IconButton>
                <IconButton size="small" color="error" onClick={() => onDelete(p.id)}><DeleteIcon fontSize="small" /></IconButton>
              </td>
            </tr>
          ))}
        </tbody>
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>{editing ? 'Editar plan' : 'Nuevo plan'}</DialogTitle>
        <DialogContent>
          <TextField margin="dense" label="Nombre" fullWidth value={form.nombre} onChange={e=>setForm(f=>({ ...f, nombre: e.target.value }))} />
          <TextField margin="dense" label="Precio" type="number" fullWidth value={form.precio} onChange={e=>setForm(f=>({ ...f, precio: Number(e.target.value) }))} />
          <TextField margin="dense" label="Duración (días)" type="number" fullWidth value={form.duracion} onChange={e=>setForm(f=>({ ...f, duracion: Number(e.target.value) }))} />
          <TextField margin="dense" label="Tipo" fullWidth value={form.tipo} onChange={e=>setForm(f=>({ ...f, tipo: e.target.value }))} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button onClick={onSave} variant="contained">Guardar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PlanList;



