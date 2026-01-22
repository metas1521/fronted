// Configuración de la API
// Usa variable de entorno o fallback inteligente
export const getApiBaseUrl = (): string => {
    if (typeof window === 'undefined') {
        return 'http://localhost:5000';
    }
    
    const hostname = window.location.hostname;
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '';
    
    // PRIORIDAD 1: Si estamos en localhost, SIEMPRE usar localhost:5000 (ignorar localStorage con URLs viejas)
    if (isLocalhost) {
        // Limpiar localStorage si tiene URLs de Cloudflare viejas
        const storedUrl = localStorage.getItem('api_base_url');
        if (storedUrl && storedUrl.includes('trycloudflare.com')) {
            console.log('🧹 [API] Limpiando URL vieja de Cloudflare del localStorage');
            localStorage.removeItem('api_base_url');
        }
        return 'http://localhost:5000';
    }
    
    // PRIORIDAD 1.5: Si estamos en Replit, usar URL del backend de Replit
    if (hostname.includes('replit.dev')) {
        // URL fija del backend para producción
        const replitBackendUrl = 'https://workspace.ghostsetshostse.replit.dev';
        console.log('🌐 [API] Detectado entorno Replit, usando backend:', replitBackendUrl);
        return replitBackendUrl;
    }
    
    // PRIORIDAD 2: Variable global inyectada por config.js (auto-generada por script de actualización)
    if ((window as any).__BACKEND_URL__) {
        const injectedUrl = (window as any).__BACKEND_URL__;
        if (injectedUrl) {
            return injectedUrl;
        }
    }
    
    // PRIORIDAD 3: localStorage (runtime, actualizable sin rebuild) - solo si NO es localhost
    const storedApiUrl = localStorage.getItem('api_base_url');
    if (storedApiUrl) {
        // Validar que la URL almacenada no esté rota
        if (storedApiUrl.includes('trycloudflare.com')) {
            // Verificar si la URL es válida (no hacer petición, solo validar formato)
            console.log('🌐 [API] Usando URL de Cloudflare desde localStorage:', storedApiUrl);
            return storedApiUrl;
        }
    }
    
    // PRIORIDAD 4: Meta tag
    const metaApiUrl = document.querySelector('meta[name="api-url"]')?.getAttribute('content');
    if (metaApiUrl) {
        return metaApiUrl;
    }
    
    // PRIORIDAD 5: Variable de entorno (build-time)
    if (import.meta.env.VITE_API_URL) {
        return import.meta.env.VITE_API_URL;
    }
    
    // PRIORIDAD 6: Si estamos en Cloudflare Tunnel
    if (hostname.includes('trycloudflare.com') || hostname.includes('cloudflare')) {
        console.warn('⚠️ [API] Frontend en Cloudflare pero URL del backend no configurada.');
        console.info('💡 Para configurar, ejecuta en la consola:');
        console.info('   localStorage.setItem("api_base_url", "https://URL_BACKEND.trycloudflare.com");');
        console.info('   location.reload();');
        // Intentar mismo dominio (puede funcionar si backend está en el mismo túnel)
        return `${window.location.protocol}//${hostname}`;
    }
    
    // PRIORIDAD 7: Otro host (asumir puerto 5000)
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        return `${window.location.protocol}//${hostname}:5000`;
    }
    
    // FALLBACK: localhost
    return 'http://localhost:5000';
};

// Función para detectar y actualizar automáticamente la URL del backend
export const detectBackendUrl = async (): Promise<void> => {
    if (typeof window === 'undefined') return;
    
    const hostname = window.location.hostname;
    
    // Solo intentar detectar si estamos en Cloudflare Tunnel
    if (!hostname.includes('trycloudflare.com') && !hostname.includes('cloudflare')) {
        return;
    }
    
    // Si ya tenemos una URL configurada, no hacer nada
    if (localStorage.getItem('api_base_url')) {
        return;
    }
    
    // Intentar obtener la URL del backend desde múltiples fuentes posibles
    // Primero intentar desde el mismo dominio (si el backend está en el mismo túnel)
    // Luego desde localhost (si estamos en el navegador local)
    const possibleBackendUrls = [
        `${window.location.protocol}//${hostname}/api/config/backend-url`,
        `http://localhost:5000/api/config/backend-url`
    ];
    
    for (const url of possibleBackendUrls) {
        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                },
                // Timeout corto para no bloquear
                signal: AbortSignal.timeout(3000)
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.backendUrl && data.backendUrl !== 'http://localhost:4000') {
                    console.log('✅ [API] URL del backend detectada automáticamente:', data.backendUrl);
                    localStorage.setItem('api_base_url', data.backendUrl);
                    return;
                }
            }
        } catch (e) {
            // Silenciar errores, solo intentar siguiente URL
            continue;
        }
    }
    
    console.warn('⚠️ [API] No se pudo detectar automáticamente la URL del backend');
    console.info('💡 Para configurar manualmente, ejecuta en la consola:');
    console.info('   localStorage.setItem("api_base_url", "https://URL_BACKEND.trycloudflare.com");');
    console.info('   location.reload();');
};

// Detectar automáticamente al cargar (solo en el navegador)
if (typeof window !== 'undefined') {
    // Ejecutar en el siguiente tick para no bloquear el render inicial
    setTimeout(() => {
        detectBackendUrl().catch(() => {
            // Silenciar errores
        });
    }, 100);
}

// Mantener compatibilidad con código existente (pero este valor se cachea)
// Para obtener el valor actualizado, usar getApiBaseUrl() directamente
export const API_BASE_URL = getApiBaseUrl();

// Función helper para construir URLs completas (siempre usa el valor actualizado)
export const buildApiUrl = (endpoint: string): string => {
    // Si el endpoint ya tiene protocolo, usarlo directamente
    if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
        return endpoint;
    }
    // Usar getApiBaseUrl() para obtener el valor actualizado en cada llamada
    const baseUrl = getApiBaseUrl();
    const fullUrl = `${baseUrl}${endpoint}`;
    
    // Debug: mostrar qué URL se está usando (solo en desarrollo o Cloudflare)
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
        
        if (isLocalhost || hostname.includes('trycloudflare.com')) {
            console.log('🌐 [API] buildApiUrl:', { 
                endpoint, 
                baseUrl, 
                fullUrl,
                hostname,
                localStorage: localStorage.getItem('api_base_url') || '(no configurado)'
            });
        }
    }
    
    return fullUrl;
};

