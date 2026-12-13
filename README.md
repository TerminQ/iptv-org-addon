# 📺 Addon de Stremio para IPTV-org

Addon para Stremio que proporciona acceso a canales de IPTV públicamente disponibles de todo el mundo, impulsado por [iptv-org](https://github.com/iptv-org/iptv).

## ✨ Características
- **Por Categoría**: Noticias, Deportes, Películas, Infantil, Música, etc.
- **Por País**: EE. UU., Reino Unido, España, Francia, México, Argentina, etc.
- **Por Idioma**: Español, Inglés, Francés, Alemán, etc.
- **Actualización Automática**: Obtiene datos en tiempo real desde la API oficial de iptv-org.

## 🚀 Instalación y Despliegue
1. Despliega este código en [Render](https://render.com) (Gratis) como "Web Service".
   - Build Command: `npm install`
   - Start Command: `npm start`
2. Copia la URL que te dé Render (ej: `https://tu-app.onrender.com`).
3. Abre tu navegador y ve a: `stremio://tu-app.onrender.com/manifest.json`
4. Haz clic en "Install Addon".

## ⚠️ Aviso Legal
Este addon **no aloja ningún archivo de video**. Solo actúa como directorio de URLs públicas. Se recomienda usar un reproductor externo (VLC/MPV) desde Stremio para evitar problemas de CORS.