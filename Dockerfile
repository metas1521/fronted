# Frontend BMRX - Dockerfile para evitar que se duerma en Replit
FROM node:18-alpine

WORKDIR /app

# Copiar package files
COPY package*.json ./

# Instalar dependencias
RUN npm ci

# Copiar código fuente
COPY . .

# Construir la aplicación
RUN npm run build

# Instalar serve para servir archivos estáticos
RUN npm install -g serve

# Exponer puerto
EXPOSE 3000

# Mantener vivo el contenedor y servir la app
CMD ["sh", "-c", "while true; do echo 'Keeping frontend alive...'; sleep 300; done & serve -s dist -l 3000"]
