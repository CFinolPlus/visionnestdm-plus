# Operación segura

Instalación de un solo propietario. En producción usa sistema actualizado, HTTPS, red privada para PostgreSQL y Redis, buzón administrativo fiable, correo permitido explícito y límites de petición en el proxy. No publiques .local ni logs. El servidor nativo escucha solo en loopback. No pases tokens a chats ni a comandos que se guarden en el historial. La demo no autoriza Meta; no habilites su acceso por túnel o proxy.

Un registro no verifica por sí mismo la propiedad del correo. No hay remitente comercial ni automatización masiva; antes de campañas reales añade confirmación de dirección, baja operativa y los avisos correspondientes. El propietario debe adaptar privacidad, conservación, exportación y borrado a su despliegue. Al restaurar datos reales, conserva la lista de bajas vigente.

Para comunicar un fallo utiliza un canal privado con el mantenedor; en incidencias públicas no incluyas credenciales, correos, cuerpos de mensajes ni enlaces de acceso.
