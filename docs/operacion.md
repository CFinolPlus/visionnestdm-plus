# Operación: demo, servidor y recuperación

**Prerrequisitos.** Utiliza los instaladores de [Node.js](https://nodejs.org/en/download), [PostgreSQL](https://www.postgresql.org/download/) y [Redis](https://redis.io/docs/latest/operate/oss_and_stack/install/). En Debian/Ubuntu, con autorización del administrador, los paquetes del sistema son normalmente `git python3 postgresql postgresql-client redis-server redis-tools`; instala Node 22.13+ por separado si tu distribución proporciona una versión anterior. Comprueba `command -v initdb pg_ctl psql pg_dump pg_restore createdb dropdb redis-server redis-cli`. En macOS con Homebrew puedes usar `brew install node@22 postgresql@14 redis` y añadir a la sesión `export PATH="$(brew --prefix node@22)/bin:$(brew --prefix postgresql@14)/bin:$PATH"`. En equipos Debian con varias versiones selecciona el directorio bin de la versión elegida. Ejecuta el instalador con tu usuario, no con sudo.

### Servidor real

1. Prepara un servidor dedicado o contenedor de sistema con un usuario sin privilegios. Si administras PostgreSQL localmente, el administrador puede crear un usuario con `createuser --pwprompt visionnest_app` y luego `createdb --owner=visionnest_app visionnest_dm`. No ejecutes esas órdenes si ya existen el rol o la base. El usuario de migración debe poder crear tablas e índices en su propia base. No concedas superusuario a la aplicación.
2. Crea una instancia Redis dedicada con contraseña, solo accesible desde el servidor. Si usas servicios administrados, respeta sus requisitos TLS. No uses bases de otra aplicación. Conserva las contraseñas en tu gestor de secretos; en las URL codifica los caracteres reservados. Las cadenas de conexión pertenecen a `.local/settings.json`, nunca a GitHub.
3. Desde **otra copia limpia**, ejecuta `python3 manage.py init-live`, configura los campos de la guía, luego `install` y `run`. Configura un proxy inverso con TLS. En Caddy, si tu puerto interno es 3190, la regla de destino es `reverse_proxy 127.0.0.1:3190` bajo **tu** dominio. No expongas .local ni el directorio del proyecto como sitio estático. Limita tamaños y frecuencia de las peticiones públicas en el proxy.
4. Para mantener la instancia en Linux, instala una unidad systemd **solo después** de haber probado el arranque manual. Ejemplo para una instalación ubicada en /srv/visionnestdm-plus con usuario visionnest. Ajusta rutas y PATH antes de usarlo. Detén primero el run manual para no duplicar trabajadores.

```ini
[Unit]
Description=VisionNestDM+
After=network-online.target
Wants=network-online.target

[Service]
User=visionnest
WorkingDirectory=/srv/visionnestdm-plus
Environment=PATH=/usr/local/bin:/usr/bin:/bin
ExecStart=/usr/bin/python3 /srv/visionnestdm-plus/manage.py run
Restart=on-failure
RestartSec=5
UMask=0077
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
```

Guarda la unidad revisada como visionnestdm-plus.service en la carpeta de unidades del sistema. Con permisos administrativos ejecuta `systemctl daemon-reload` y `systemctl enable --now visionnestdm-plus`. Comprueba `systemctl status visionnestdm-plus` y, como propietario de la carpeta, `python3 manage.py doctor`. El ejemplo es de operación; la verificación de la entrega se hizo con el lanzador nativo, no sobre tus DNS ni SMTP.

### Datos y copias

- `run` conserva los datos al detenerse. No borres .local para actualizar: contiene configuración, claves y, en demo, PostgreSQL/Redis.
- Con el lanzador detenido, `python3 manage.py backup` crea un volcado PostgreSQL en .local. Mueve o copia el volcado a almacenamiento **cifrado fuera del equipo**, junto a una copia protegida de settings.json. No publiques ninguno. Los trabajos pendientes de Redis no están en el volcado SQL: respalda también Redis o vacía la cola mediante una pausa ordenada antes de una migración real.
- En demo, `python3 manage.py restore-demo` prueba el último volcado en una base nueva de nombre aleatorio. No restaura encima de la base de uso. Para restaurar producción, detén web, worker y cron; restaura con pg_restore a una base **vacía distinta**, verifica conteos y permisos, restablece las claves originales y cambia la conexión solo después de validar. No reactives una cola antigua sin revisar duplicados.
- Para auditar el paquete de pruebas completo, con `run` detenido y en demo, ejecuta `python3 manage.py test`. Crea una base PostgreSQL desechable y usa el espacio 15 del Redis dedicado de la demo. Para la prueba HTTP, mantén `run` activo y ejecuta `smoke` desde otra terminal.
- La interfaz no tiene remitente de newsletters ni autoverificación del email del visitante. Conserva la baja vigente, adapta las políticas a tu organización y define la retención y los procedimientos de acceso/borrado antes de recoger direcciones reales.

### Diagnóstico habitual

«Puerto ocupado» no significa que haya que cerrar otra app: comprueba quién lo usa y elige puertos libres en una instalación nueva. Para la demo, usa **exactamente** la dirección indicada, sin alternar localhost y 127.0.0.1. Si /api/health dice degraded, mira los logs privados web.log y worker.log. Un reinicio no concede permisos de Meta ni verifica un remitente de correo. Si la app recibe un comentario pero no envía, revisa el registro del trabajador, los límites de Meta y los mensajes en Solicitudes antes de reintentar.
