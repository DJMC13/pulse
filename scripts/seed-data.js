export const TEAM_NAME = 'Equipo Nova'
export const TEAM_INVITE_CODE = 'NOVA01'
export const DEMO_PASSWORD = 'PulseDemo2026!'
export const RETURNING_USER = 'sofia'

export const PEOPLE = [
  { key: 'carla', email: 'carla@nova.test', fullName: 'Carla Mendoza', role: 'lead' },
  { key: 'diego', email: 'diego@nova.test', fullName: 'Diego Rojas', role: 'member' },
  { key: 'ana', email: 'ana@nova.test', fullName: 'Ana Torres', role: 'member' },
  { key: 'luis', email: 'luis@nova.test', fullName: 'Luis Paredes', role: 'member' },
  { key: 'sofia', email: 'sofia@nova.test', fullName: 'Sofía Vega', role: 'member' },
  { key: 'mateo', email: 'mateo@nova.test', fullName: 'Mateo Quispe', role: 'member' },
]

const c = (done, planned, blockers = []) => ({ done, planned, blockers })

// Index 0 = oldest of the 10 business days before today, 9 = most recent. null = no check-in.
export const CHECKINS = {
  carla: [
    c(['Definí el alcance del sprint 14 con producto'], ['Revisar backlog y priorizar historias de pagos']),
    c(['Priorización del backlog terminada'], ['Reunión de seguimiento con el cliente piloto']),
    c(['Reunión con el cliente piloto: piden notificaciones de reserva'], ['Escribir criterios de aceptación de notificaciones']),
    c(['Criterios de aceptación de notificaciones listos'], ['Planificar la migración a Postgres 16']),
    c(['Acordamos con el equipo que los despliegues a producción se harán solo los martes y jueves'], ['Documentar la política de despliegues']),
    c(['Política de despliegues publicada en el wiki'], ['Preparar el demo del sprint'], ['Falta definir quién revisa los PR de infraestructura']),
    c(['Demo del sprint ensayada'], ['Presentar el demo al cliente piloto']),
    c(['Demo al cliente piloto: feedback positivo, piden modo oscuro para después'], ['Reunión de retro del sprint']),
    c(['Retro del sprint 14: decidimos usar Zustand y descartar Redux para el estado global'], ['Armar el plan del sprint 15']),
    c(['Plan del sprint 15 compartido con el equipo'], ['Revisar métricas de adopción de la beta']),
  ],
  diego: [
    c(['Diseñé el esquema de la tabla payments'], ['Implementar endpoints de órdenes']),
    c(['Endpoints de órdenes listos con tests'], ['Documentar la API de órdenes en OpenAPI']),
    c(['API de órdenes documentada'], ['Empezar el servicio de notificaciones por email']),
    c(['Servicio de emails: plantilla de confirmación de reserva'], ['Terminar el envío de emails con cola de reintentos']),
    c(['Cola de reintentos de emails funcionando'], ['Revisar el rendimiento de la búsqueda de reservas']),
    c(['Optimicé la búsqueda de reservas, bajó de 900 ms a 200 ms'], ['Escribir workflow de GitHub Actions para correr los tests del backend']),
    c(['Primer borrador del workflow de tests del backend'], ['Implementar el webhook de Stripe para confirmar pagos'], ['Esperando las credenciales de Stripe de producción']),
    c(['Webhook de Stripe en modo de prueba con firma verificada'], ['Optimizar los índices de la tabla payments'], ['Esperando las credenciales de Stripe de producción']),
    c(['Decidimos usar Stripe Checkout en lugar de formularios de tarjeta propios'], ['Manejar reembolsos parciales en el webhook']),
    c(['Reembolsos parciales manejados'], ['Preparar la migración a Postgres 16']),
  ],
  ana: [
    c(['Maqueté la pantalla de reservas'], ['Conectar la pantalla de reservas con la API']),
    c(['Pantalla de reservas conectada'], ['Agregar estados de carga y error a las listas']),
    c(['Skeletons y estados vacíos en reservas'], ['Hacer responsive el calendario']),
    c(['Calendario responsive en móvil'], ['Corregir bugs de accesibilidad reportados por QA']),
    c(['Arreglé contraste y foco en formularios'], ['Migrar el estado global del carrito']),
    c(['Primer avance de la migración del estado del carrito'], ['Integrar el login con Google en la web']),
    c(['Botón de Google y pantalla de login rediseñada'], ['Implementar el flujo OAuth de Google en el frontend']),
    c(['Flujo OAuth de Google con redirect funcionando'], ['Pantalla de historial de pagos en el dashboard']),
    c(['Maqueta del historial de pagos aprobada'], ['Conectar el historial de pagos con la API']),
    c(['Historial de pagos conectado, falta paginación'], ['Paginación del historial de pagos']),
  ],
  luis: [
    c(['Configuré el seed de datos para desarrollo'], ['Implementar búsqueda por destino']),
    c(['Búsqueda por destino con filtros'], ['Ordenar resultados por precio y valoración']),
    c(['Ordenamiento por precio y valoración'], ['Panel de administración: listado de usuarios']),
    c(['Listado de usuarios en el panel admin'], ['Acciones de suspender y reactivar usuarios']),
    c(['Suspensión de usuarios lista'], ['Auditoría de acciones del panel admin']),
    c(['Registro de auditoría básico'], ['Exportar reportes del panel admin a CSV']),
    c(['Exportación a CSV terminada'], ['Agregar inicio de sesión con cuenta de Google usando OAuth'], ['Sin acceso a la consola de Google Cloud para crear credenciales']),
    c(['Investigué las librerías de OAuth'], ['Procesar los eventos de pago de Stripe y marcar la orden como pagada']),
    c(['Primera versión del procesamiento de eventos de pago'], ['Pruebas del flujo de pagos con tarjetas de prueba'], ['Sin acceso a la consola de Google Cloud para crear credenciales']),
    c(['Pruebas de pagos con tarjetas de prueba'], ['Corregir bugs del panel admin']),
  ],
  sofia: [
    c(['Armé el plan de pruebas de la beta'], ['Casos de prueba para reservas']),
    c(['Casos de prueba de reservas escritos'], ['Automatizar pruebas de humo con Playwright']),
    c(['Pruebas de humo automatizadas'], ['Probar el flujo de cancelación']),
    c(['Encontré 4 bugs en cancelaciones, ya reportados'], ['Verificar los arreglos de cancelaciones']),
    c(['Arreglos de cancelaciones verificados'], ['Pruebas de accesibilidad en móvil']),
    c(['Reporte de accesibilidad entregado'], ['Último día antes de vacaciones: dejar el plan de pruebas documentado'], ['Falta acceso a un dispositivo iOS para probar la beta']),
    null,
    null,
    null,
    null,
  ],
  mateo: [
    c(['Provisioné el entorno de staging'], ['Configurar variables de entorno seguras']),
    c(['Secrets gestionados desde el proveedor de nube'], ['Monitoreo básico con alertas']),
    c(['Alertas de latencia y errores configuradas'], ['Backups automáticos de la base de datos']),
    null,
    c(['Backups diarios verificados con una restauración de prueba'], ['Revisar costos de infraestructura']),
    c(['Reporte de costos: bajamos 20% apagando staging de noche'], ['Configurar el pipeline de CI en GitHub Actions con lint y tests']),
    c(['Pipeline de CI: job de lint funcionando'], ['Agregar el job de tests y caché de dependencias']),
    c(['Job de tests en CI con caché'], ['Preparar entorno de pruebas para la migración a Postgres 16'], ['Se acabaron los minutos gratuitos de GitHub Actions del mes']),
    c(['Decidimos usar runners propios en lugar de pagar más minutos de Actions'], ['Instalar runner auto-hospedado'], ['Se acabaron los minutos gratuitos de GitHub Actions del mes']),
    c(['Runner auto-hospedado en pruebas'], ['Terminar el runner y mover los jobs']),
  ],
}

export const TODAY_CHECKINS = {
  carla: c(['Revisé métricas de adopción: 62% de usuarios activos semanales'], ['Reunión de planificación del sprint 15']),
  diego: c(['Avancé el script de migración a Postgres 16'], ['Probar la migración en staging'], ['Necesito el entorno de staging libre de Mateo']),
  ana: c(['Paginación del historial de pagos terminada'], ['Revisar el login con Google con Luis']),
}

export const DECISIONS = [
  { author: 'carla', dayIndex: 4, summary: 'Los despliegues a producción se harán solo los martes y jueves.' },
  { author: 'diego', dayIndex: 8, summary: 'Se usará Stripe Checkout en lugar de formularios de tarjeta propios.' },
  { author: 'carla', dayIndex: 8, summary: 'Se usará Zustand para el estado global y se descarta Redux.' },
  { author: 'mateo', dayIndex: 8, summary: 'Se usarán runners propios en GitHub Actions en lugar de pagar más minutos.' },
]

// Ground truth used by seed and by the detector precision test.
export const LABELED_PAIRS = [
  {
    duplicate: true,
    a: 'Integrar el login con Google en la web',
    b: 'Agregar inicio de sesión con cuenta de Google usando OAuth',
  },
  {
    duplicate: true,
    a: 'Configurar el pipeline de CI en GitHub Actions con lint y tests',
    b: 'Escribir workflow de GitHub Actions para correr los tests del backend',
  },
  {
    duplicate: true,
    a: 'Implementar el webhook de Stripe para confirmar pagos',
    b: 'Procesar los eventos de pago de Stripe y marcar la orden como pagada',
  },
  {
    duplicate: false,
    a: 'Optimizar los índices de la tabla payments',
    b: 'Pantalla de historial de pagos en el dashboard',
  },
]
