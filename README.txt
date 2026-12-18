ANIME ACADEMY ONLINE — PROTOTIPO MULTIJUGADOR 0.2
================================================

Incluye:
- Mundo compartido para varios jugadores conectados al mismo servidor.
- Movimiento sincronizado en tiempo real.
- Combate básico y habilidad especial con energía.
- Rivales de práctica y monedas.
- Chat global.
- Teléfono de demostración.
- Controles de teclado y táctiles.
- Cliente web adaptable a Android y PC.

REQUISITOS
- Node.js 18 o posterior.
- Conexión a Internet para instalar dependencias y para jugar a través de Internet.

INICIAR EN PC
1. Extrae el ZIP.
2. Abre una terminal dentro de la carpeta.
3. Ejecuta: npm install
4. Ejecuta: npm start
5. Abre http://localhost:3000 en el navegador.

PROBAR EN LA MISMA RED WIFI
1. Inicia el servidor en el PC.
2. Averigua la IP local del PC.
3. En el móvil conectado al mismo Wi-Fi abre http://IP-DEL-PC:3000.
   Permite el acceso de Node.js en el firewall si lo solicita.

PUBLICAR EN INTERNET
El proyecto necesita desplegar server.js en un proveedor que admita Node.js y WebSockets.
Configura el puerto mediante la variable PORT. Después comparte la URL HTTPS del servicio.
No hay un servidor público ya contratado ni una URL online incluida en este ZIP.

NOTAS
Este es un prototipo multijugador funcional de base, no un MMO terminado.
Las cuentas persistentes, contraseñas seguras, base de datos, moderación, anti-trampas,
mapas ampliados, creación visual de personajes y aplicaciones sociales reales aún requieren desarrollo.
No uses datos personales reales en este prototipo.
