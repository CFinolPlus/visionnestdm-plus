# De un comentario a un recurso
VisionNestDM+ / Guía de instalación · v0.1.0

## Qué vas a conseguir
Una persona comenta PLANTILLA en un reel. Tu campaña reconoce la palabra y le responde por privado. El botón dirige a tu propio recurso. El formulario conserva la campaña de origen cuando registra el correo. Pedir la plantilla y aceptar publicidad son decisiones separadas.

## Empieza por la demo
La demo corre en tu ordenador, no necesita Meta, no envía mensajes y usa datos ficticios. Incluye dos campañas y dos regalos. El segundo recorrido, en un servidor con HTTPS, sí conecta con la cuenta profesional del propietario.
¿Necesitas comprar un dominio? Para probar, no. Para conectar Instagram, sí necesitas controlar un dominio o subdominio público con HTTPS válido. Si ya tienes una web, puedes conservarla y usar un subdominio nuevo. HTTP sin la S solo sirve para la demo o para redirigir a HTTPS.

## Qué necesitas
Para el recorrido probado: terminal macOS o Linux, usuario sin privilegios, acceso a Internet durante la instalación y espacio libre para dependencias, compilación y bases. Herramientas: Git, Python 3.9 o posterior, Node.js 22.13 o posterior de la rama 22, npm, PostgreSQL 14 o posterior y Redis con sus utilidades. En Windows se propone WSL2 con una distribución Linux; no se verificó Windows nativo. Docker no es requisito.

## Comprueba antes de instalar
`git --version`
`python3 --version`
`node --version`
`npm --version`
`pg_ctl --version`
`redis-server --version`
También deben estar en PATH initdb, psql, pg_dump, pg_restore, createdb, dropdb y redis-cli. En macOS, si PostgreSQL o Node se instalaron como fórmulas versionadas de Homebrew, añade el directorio bin de la fórmula a PATH. En distribuciones Debian/Ubuntu, el bin de PostgreSQL suele estar en /usr/lib/postgresql/VERSION/bin. El paquete de cliente solo no basta.
¿Dónde se escribe esto? En Mac abre Spotlight y busca Terminal. En Linux abre Terminal. En Windows con WSL2 abre tu distribución de Linux. Copia un comando cada vez y pulsa Intro; no copies el resultado de vuelta como si fuera otro comando. Si ves «command not found», consulta docs/operacion.md o usa el mensaje de la sección 03 para que tu asistente prepare los requisitos.

---
# 01 / Arranca desde cero
## 1. Descarga una versión concreta
Abre una terminal en una carpeta de trabajo nueva. No lo hagas dentro de otro despliegue ni como root. Descarga la versión que figura en la portada del manual:
`git clone --branch v0.1.0 --depth 1 https://github.com/CFinolPlus/visionnestdm-plus.git`
`cd visionnestdm-plus`
También puedes descargar el ZIP desde la release. Descomprímelo y abre la terminal dentro de la carpeta donde veas manage.py.

## 2. Genera tu configuración e instala
`python3 manage.py init-demo`
`python3 manage.py install`
El primer comando crea secretos nuevos en .local/settings.json con permisos privados; no sobrescribe una configuración existente. El segundo instala dependencias, crea una base local aislada, aplica migraciones, compila el panel y prepara dos campañas de muestra. No necesita tus credenciales ni las del creador.

## 3. Inicia y comprueba
`python3 manage.py run`
Deja esa terminal abierta. Verás la dirección del panel; normalmente usa el puerto 3190, pero la demo elige otro si está ocupado al inicializarse. En otra terminal, entra en la misma carpeta y ejecuta:
`python3 manage.py doctor`
Resultado esperado: OK para web, PostgreSQL, Redis y trabajador. Eso verifica el servidor, no los permisos de Meta. Si se cierra la terminal, los servicios locales se detienen. Para volver a abrir, usa run; no repitas init-demo.

---
# 02 / Comprueba el embudo
## Mira lo que ve el visitante
En la dirección que imprimió run abre /demo. Escribe PLANTILLA. Aparece una vista previa del DM, identificada como simulada. Pulsa el botón y registra un correo de ejemplo sin marcar novedades. El formulario revela el calendario. Repite con GUÍA y el mismo correo para recibir el segundo recurso. No se publica nada en Instagram.

## Entra como administrador
Abre /login, escribe demo@example.invalid y solicita tu enlace. En la demo no llega a una bandeja externa: abre tú el enlace guardado en .local/ultimo-acceso.txt de esta instalación. No lo pegues en chats y no publiques ese archivo. Comprueba que el dominio y el puerto coinciden con tu demo.

## Lee los resultados
En Recursos y leads verás las campañas y sus tasas. Entra en cada campaña para ver el correo y el recurso. Un clic al botón de un recurso propio genera una apertura; el porcentaje divide registros por aperturas, no por seguidores. El mismo correo puede figurar en dos campañas sin ser dos suscriptores. Un enlace externo tiene clics de seguimiento, pero no necesariamente registros en tu portal.

## Haz la prueba automática
`python3 manage.py smoke`
Necesita run activo. Genera un correo ficticio, realiza un acceso de prueba, recorre las dos campañas, comprueba que el contenido está protegido, rechaza una repetición y retira el permiso comercial. Usa solo la demo. El test solicita su propio enlace de acceso: si estabas a punto de usar el archivo del buzón, solicita otro después. Las pruebas dejan datos ficticios visibles.

---
# 03 / Instala con Codex o Claude
## Si ya tienes el repositorio abierto
Pega este mensaje en Codex o Claude Code dentro de la carpeta de VisionNestDM+. El asistente sirve para instalar; no es un servicio que la aplicación necesite para funcionar.

«Lee AGENTS.md y docs/guia.md de esta versión. Trabaja solo en esta carpeta y en modo demo. Comprueba las versiones y el PATH. Si falta software, explícame qué hace falta y usa la fuente oficial de mi sistema. No toques otros servicios. Si no existe configuración, ejecuta init-demo. Ejecuta install y run, después doctor y smoke. No leas en voz alta ni muestres secretos, enlaces de acceso o correos reales. Déjame el enlace local del panel, qué comprobaciones pasaron y cómo detenerlo».

## Si empiezas con una carpeta vacía
Añade al principio: «Clona el repositorio CFinolPlus/visionnestdm-plus desde GitHub en una carpeta nueva, en la etiqueta v0.1.0. No uses un repositorio de nombre similar ni la rama de desarrollo». Si usas Claude Code, CLAUDE.md remite a las mismas instrucciones. No aceptes propuestas de publicar .local ni de instalar una clave del autor.

## Lo que debe decirte al terminar
La dirección local, el resultado de doctor, el resultado de smoke y cualquier requisito que no se verificó. No basta un mensaje de “compilado”: hace falta abrir el regalo y comprobar el registro. Para detener la demo, pulsa Ctrl+C en la terminal de run; los datos permanecen en .local.

---
# 04 / Decide dónde vivirá el panel
## Dos recorridos: elige uno
Para aprender hoy: tu ordenador, ninguna compra. Abre la dirección HTTP que imprime run. La dirección 127.0.0.1 significa «este mismo equipo»: ni Instagram ni otra persona pueden entrar por ella.
Para usar Instagram de verdad: un servidor que siga encendido cuando cierres el portátil, una dirección pública estable, un nombre de dominio o subdominio que controles y HTTPS con un certificado válido. Un dominio solo es el nombre: no ejecuta el programa. Un alojamiento que solo admite páginas estáticas tampoco ejecuta el panel, PostgreSQL y el trabajador.

## ¿Dominio o subdominio?
Si tu web ya vive en tumarca.example, usa un nombre nuevo como dm.tumarca.example. No hace falta comprar otro dominio ni mover la web. Si compraste un dominio exclusivamente para este panel, también puedes usar el dominio entero. Elige una opción y usa siempre el mismo nombre. Todos los nombres que terminan en .example son de muestra: sustitúyelos por el tuyo.

## Anota estos datos antes de seguir
Nombre público que usaré: ____________________ . IP pública del servidor: ____________________ . Empresa donde gestiono el DNS: ____________________ . Correo que administrará el panel: ____________________ . No apuntes aquí contraseñas, tokens ni claves. Si no sabes la IP, abre el panel de tu proveedor del servidor y busca «IPv4 pública». No es la dirección Wi-Fi de tu ordenador.

## ¿Y si alguien ya administra esa máquina?
Pídele un sitio HTTPS para tu nombre que reenvíe al puerto local de VisionNestDM+, sin cambiar la web, el correo ni el acceso SSH existentes. En un servidor compartido no instales un segundo proxy ni reemplaces el actual. Si eres tú quien administra un VPS nuevo, sigue las páginas siguientes.

---
# 05 / Apunta el nombre al servidor
## 1. Entra donde se gestiona tu DNS
DNS es la agenda que traduce tu nombre a una IP. En el proveedor que gestiona los servidores de nombres del dominio, abre «DNS», «Zona DNS» o «Administrar registros». Puede ser distinto del sitio donde pagaste el dominio. No cambies los servidores de nombres para añadir este registro.

## 2. Añade solo tu registro
Pulsa «Añadir registro». Tipo: A. Nombre o Host: dm para crear dm.tumarca.example (algunos paneles piden el nombre completo). Valor o Destino: la IPv4 pública real del servidor. TTL: automático. Guarda. Ejemplo ficticio de cómo se ve:
`Tipo: A     Nombre: dm     Valor: 203.0.113.24     TTL: Auto`
No copies esa IP: está reservada para ejemplos. Si usas el dominio entero de un dominio exclusivo, el nombre normalmente es @. Si ya existe un registro para el nombre elegido, no lo sobrescribas sin identificarlo. No toques @, www, MX ni otros registros de una web que ya funciona. No añadas AAAA si el servidor no tiene IPv6 pública configurada.

## 3. Comprueba antes de pedir el certificado
Abre una terminal en tu ordenador y sustituye el nombre de muestra:
`nslookup -type=A dm.tumarca.example`
Busca la respuesta para tu nombre, no la dirección del servidor DNS que aparece primero. Debe devolver tu IP. Si dice que no existe o devuelve una IP anterior, espera a que cambien las cachés y revisa nombre y destino. Si usas Cloudflare y quieres seguir este recorrido sencillo, deja solo ese registro nuevo en «Solo DNS» para esta comprobación; con el proxy activo verás IP del proveedor. No cambies el modo de los demás registros.

---
# 06 / Activa HTTPS sin mover tu web
## 1. Comprueba servidor y puertos
HTTP usa normalmente 80. HTTPS usa 443, cifra la conexión y verifica el nombre del sitio. En el cortafuegos del proveedor y del servidor permite tráfico web TCP 80 y 443 al proxy. Conserva tu acceso administrativo existente. No abras a Internet PostgreSQL, Redis ni el puerto interno del panel.

## 2. En Linux, si todavía no hay un proxy
En un VPS nuevo puedes [instalar Caddy desde su guía oficial](https://caddyserver.com/docs/install). Si ya hay Nginx, Apache, Caddy o un panel de hosting que ocupa 80/443, usa ese mismo proxy con un nuevo sitio y certificado. No apagues un servicio para hacer sitio.
Ejemplo para Caddy con el puerto interno 3190: abre /etc/caddy/Caddyfile con sudoedit, conserva el contenido existente y añade estas tres líneas con tu nombre real. Usa el VN_PORT de tu configuración si es distinto:
`dm.tumarca.example {`
`    reverse_proxy 127.0.0.1:3190`
`}`
`sudo caddy validate --config /etc/caddy/Caddyfile`
Si la validación pasa y Caddy ya está en marcha:
`sudo systemctl reload caddy`
Para una instalación nueva que todavía no esté iniciada, usa sudo systemctl enable --now caddy. Con DNS y puertos correctos, Caddy solicita y renueva el certificado. No lo solicites para el nombre de ejemplo.

## 3. Verifica desde fuera de tu Wi-Fi
Una vez arrancado el panel (página 08), abre https://TU-NOMBRE/login en el móvil con datos. Debe cargar el acceso sin advertencias. En el recorrido de Caddy, http://TU-NOMBRE debe redirigir a HTTPS. Un 502 suele indicar que el proxy responde pero el panel no: revisa run y VN_PORT. Si aparece una advertencia de certificado, no la ignores: revisa nombre, DNS, 80/443 y el registro de Caddy antes de seguir con Meta. [Cómo funciona HTTPS automático](https://caddyserver.com/docs/automatic-https).

---
# 07 / Prepara datos y correo
## PostgreSQL: donde se guardan las campañas
En un VPS con PostgreSQL local, pide al administrador una base vacía exclusiva y un usuario propietario sin privilegios globales. Si administras tú una instalación Debian/Ubuntu nueva, estos comandos crean primero el usuario y luego su base. El primero pide una contraseña sin mostrarla:
`sudo -u postgres createuser --pwprompt visionnest_app`
`sudo -u postgres createdb --owner=visionnest_app visionnest_dm`
Guarda los datos en tu gestor de contraseñas. DATABASE_URL tendrá la forma postgresql://USUARIO:CLAVE@127.0.0.1:5432/BASE. Si usas una base gestionada, copia la URL privada y las opciones TLS de tu proveedor. No reutilices una base con datos de otra aplicación.

## Redis: la fila de mensajes pendientes
Prepara un Redis dedicado y autenticado que solo acepte conexiones privadas. En un servicio gestionado, copia su cadena de conexión (rediss:// si requiere TLS). Para uno local con contraseña, el formato es redis://:CLAVE@127.0.0.1:6379/0. No copies tal cual las palabras CLAVE o BASE. No desactives la protección del servicio ni abras sus puertos a Internet.

## SMTP: lo necesitas para abrir el panel real
En tu proveedor de correo abre los ajustes SMTP, no los de recepción IMAP. Necesitas servidor, puerto, usuario, contraseña SMTP y remitente autorizado. Si el proveedor exige verificar el dominio remitente, completa su verificación. EMAIL_SERVER suele tener la forma smtps://USUARIO:CLAVE@SERVIDOR:465 o smtp://USUARIO:CLAVE@SERVIDOR:587 con STARTTLS según tu proveedor. EMAIL_FROM es la dirección de envío autorizada. En las cadenas de conexión codifica los caracteres especiales del usuario o contraseña: por ejemplo, @ dentro del usuario se escribe %40.
Este correo sirve para iniciar sesión, no es un sistema de boletines. No pegues ninguna de estas cadenas en Codex, Claude, GitHub o capturas. Escríbelas directamente en tu servidor. El correo que recibe el enlace debe estar en ALLOWED_EMAILS.

---
# 08 / Conecta tu cuenta real
## Prepara una segunda copia
Clona la misma etiqueta en otra carpeta, en un servidor con un usuario sin privilegios. Prepara PostgreSQL con una base vacía dedicada y usuario propietario de esa base, Redis privado y autenticado, un dominio HTTPS y un buzón SMTP para el acceso del administrador. No uses la base ni el buzón de la demo.
`python3 manage.py init-live`
Edita .local/settings.json en privado. NEXTAUTH_URL es el origen público sin barra final; VN_PORT es el puerto interno; ALLOWED_EMAILS admite los correos administradores autorizados separados por coma. EMAIL_SERVER es la URL SMTP con autenticación y EMAIL_FROM es un remitente permitido. Configura DATABASE_URL y REDIS_URL. Conserva y respalda las claves generadas; no cambies ENCRYPTION_KEY sin migrar los tokens guardados.

## Configura Meta según la modalidad de tu propia app
Con Unified Login configura META_APP_ID, META_LOGIN_CONFIG_ID y FACEBOOK_APP_SECRET. Para una app compatible con Instagram Login configura INSTAGRAM_APP_ID e INSTAGRAM_APP_SECRET; deja vacío META_LOGIN_CONFIG_ID. No combines IDs y secretos de dos apps distintas. Usa las autorizaciones de cuenta profesional, comentarios y mensajería correspondientes al flujo de tu app; no prometas acceso a cuentas ajenas sin la revisión que Meta requiera.
Pon como URL de retorno tu origen HTTPS seguido de /api/instagram/callback. Para webhooks, utiliza tu origen HTTPS seguido de /api/webhook y el mismo WEBHOOK_VERIFY_TOKEN que generó la instalación. El secreto de la app verifica las firmas; no es el token de comprobación.

## Arranca y autoriza
Ejecuta install y run como en la demo. Envía el HTTPS público al puerto de loopback del panel mediante tu proxy; el navegador y Meta deben alcanzar el mismo dominio. No publiques los puertos de las bases. Desde Ajustes conecta Instagram, concede acceso y comprueba la suscripción a eventos de comentarios y mensajería. Si usas una cuenta de prueba, revisa los roles de la app. Para que siga funcionando después de salir o reiniciar, usa el ejemplo de servicio de docs/operacion.md. No se hizo una entrega real con tu cuenta durante la validación de esta edición.

---
# 09 / Qué pegar en cada casilla de Meta
## Sustituye dm.tumarca.example en todos los campos
En tu app de Meta for Developers abre la configuración del caso de uso de Instagram o del inicio de sesión que elegiste. Los nombres de menús varían según la modalidad. Estos son los valores correspondientes al código de esta versión:
Origen público en .local/settings.json (NEXTAUTH_URL):
`https://dm.tumarca.example`
Dominio de la app, si Meta lo pide como nombre sin protocolo:
`dm.tumarca.example`
URL de redirección OAuth válida (regresa al panel tras autorizar):
`https://dm.tumarca.example/api/instagram/callback`
URL de devolución del webhook (aquí llegan comentarios y mensajes):
`https://dm.tumarca.example/api/webhook`
Token de verificación del webhook: copia en privado el valor exacto de WEBHOOK_VERIFY_TOKEN de tu instalación y pulsa «Verificar y guardar». No uses ahí el secreto de la app ni el token de acceso de Instagram. Si abres esta URL directamente en el navegador puede devolver 403: faltan los parámetros que Meta envía al verificar.

## Las páginas públicas no son el webhook
Privacidad: /privacy. Condiciones: /terms. Instrucciones de eliminación: /data-deletion. Para cada campo pega la dirección completa empezando por tu https:// y acabando en la ruta correspondiente. Antes de recoger datos, adapta los textos y el contacto a tu organización, y comprueba desde el móvil que las tres páginas abren sin iniciar sesión.

## Última comprobación antes de activar
Entra por /login con tu correo autorizado, abre el enlace recibido por SMTP y conecta tu Instagram profesional en Ajustes. Si Meta indica «redirect URI» incorrecta, compara carácter por carácter el HTTPS, el nombre y la ruta. Si autoriza pero no llegan comentarios, confirma los eventos y la cuenta suscrita; guardar la URL por sí solo no suscribe tu cuenta.

---
# 10 / Tu primera campaña real
## Publica un regalo
En Recursos y leads crea un recurso de texto, por ejemplo un calendario. En Campañas crea una regla para un reel concreto y la palabra PLANTILLA. Escribe el mensaje, activa el botón y elige ese recurso en el selector. Si exiges seguimiento, configura también un DM inicial con texto y botón que invite a interactuar. Una confirmación que Meta no puede verificar no desbloquea el recurso. Si activas la respuesta pública, evita afirmar que la otra persona ya leyó el DM.

## Prueba con dos cuentas autorizadas
Comenta desde la segunda cuenta y revisa tanto Inbox como Solicitudes. Mira el registro de DMs. Abre el botón, completa el formulario y comprueba que el lead aparece en la campaña correcta. Distingue “aceptado por Meta” de “leído”. Meta limita la respuesta privada inicial y los seguimientos. No repitas mensajes para intentar saltarte esas reglas.

## Diagnóstico y copias
Sin evento: revisa cuenta, reel, palabra, permisos y webhook. Con evento pero sin DM: comprueba trabajador, modo y motivo del envío. Si abre el regalo pero no cuenta, usa el botón /r/ de la campaña; abrir el destino /regalo/ sin ticket deliberadamente no desbloquea contenido. Si salió un error de puerto, cierra solo tu propia instancia. Los logs viven en .local: no los compartas sin revisar.
Detén run antes de usar backup. Ejecuta python3 manage.py backup y, en demo, python3 manage.py restore-demo para ensayar la restauración en una base desechable. Una copia SQL no reemplaza la copia segura de la configuración y las claves. Para operar de forma continua y restaurar en real, consulta docs/operacion.md.

## Fuentes
[Repositorio y versiones](https://github.com/CFinolPlus/visionnestdm-plus/releases) · [PostgreSQL](https://www.postgresql.org/download/) · [Redis](https://redis.io/docs/latest/operate/oss_and_stack/install/) · [Respuestas privadas en Meta](https://developers.facebook.com/documentation/instagram-platform/private-replies/).
