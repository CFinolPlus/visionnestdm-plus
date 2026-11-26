# VisionNestDM+

Entrega por Instagram el recurso que una persona solicita en un comentario. Cada propietario instala su copia, conecta su cuenta profesional con Meta y conserva sus datos en su propio PostgreSQL. Puedes comparar campañas aunque todas dirijan al mismo portal.

**Primera vez:** [Guía paso a paso](docs/guia.md) · [Guía descargable en PDF](docs/guia.pdf) · [Versiones y descargas](https://github.com/CFinolPlus/visionnestdm-plus/releases)

**¿Necesitas dominio?** Para probar en tu ordenador, no. Para conectar Instagram necesitas un **dominio o subdominio público con HTTPS válido**, no solo HTTP. Si ya tienes una web, puedes crear un subdominio sin moverla ni comprar otro dominio. Las secciones 04–09 de la guía explican qué registro DNS crear, cómo activar y comprobar HTTPS y qué URL pegar en cada casilla de Meta.

### Pruébalo sin Instagram

En macOS o Linux, con Git, Python 3.9+, Node 22.13+ de la rama 22, npm, PostgreSQL 14+ con herramientas de servidor y Redis instalados en PATH:

```sh
git clone --branch v0.1.0 --depth 1 https://github.com/CFinolPlus/visionnestdm-plus.git
cd visionnestdm-plus
python3 manage.py init-demo
python3 manage.py install
python3 manage.py run
```

Abre la dirección que imprime la terminal. Entra en **/demo**, comenta **PLANTILLA** y abre el regalo. Para el panel, solicita un enlace con **demo@example.invalid** en **/login**. En la demo el enlace está en **.local/ultimo-acceso.txt** de tu ordenador: ábrelo tú, no lo compartas. No se envía ningún correo ni DM. La base y la cola locales no sustituyen otros servicios instalados. Ctrl+C detiene esta instancia sin borrar registros.

En una segunda terminal, dentro de la misma carpeta:

```sh
python3 manage.py doctor
python3 manage.py smoke
```

### Qué incluye

- Panel, bandeja de Instagram, campañas por palabra, respuesta privada, botones y comprobación opcional de seguimiento. Las operaciones reales requieren autorización de Meta.
- Catálogo de recursos de texto, formulario protegido por acceso de campaña, registro de permisos y baja. El contenido del regalo no se sirve antes de aceptar el formulario.
- **Recursos y leads:** aperturas, contactos únicos, permisos comerciales vigentes y tasa de registro por campaña. Un contacto puede participar en varias campañas. No se atribuyen ventas.
- Trabajador, cola Redis, migraciones PostgreSQL, copia y ensayo de restauración. La demo incluye dos campañas ficticias pausadas y un simulador; no activa una cuenta real.

### Instalación guiada con IA

Abre una **carpeta nueva** con Codex o Claude Code y pídele: «Instala VisionNestDM+ v0.1.0 siguiendo AGENTS.md y docs/guia.md. Empieza por la demo local. Verifica los prerrequisitos, ejecuta doctor y smoke, y dime qué pasó. No conectes Meta ni muestres secretos». No hace falta una suscripción de IA para que la aplicación funcione.

**Modo real:** usa otra copia, tu dominio HTTPS, tu aplicación de Meta, un SMTP para el inicio de sesión y bases dedicadas. No conviertas la demo en un servicio público. No se incluye hosting, envío masivo de emails ni aprobación de Meta. Esta versión documenta el instalador nativo, no un despliegue Docker validado. Consulta [seguridad](SECURITY.md), [licencia](LICENSE) y [procedencia](THIRD_PARTY_NOTICES.md).
