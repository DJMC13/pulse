# Pulse

Pulse es una daily asíncrona que conecta lo que hace cada persona del equipo. Cada día escribes en dos minutos qué hiciste, qué harás y qué te frena, y la IA se encarga de avisar si dos personas van por lo mismo, resumir lo que te perdiste y guardar las decisiones.

Demo: https://pulse-ten-sigma-24.vercel.app

## El problema

En un equipo remoto lo que cada quien hace está repartido entre Slack, Jira, reuniones y mensajes directos, y nadie lo junta. Eso produce trabajo duplicado, contexto perdido cuando vuelves de una ausencia, decisiones que nadie recuerda y dailies en vivo que no sirven entre zonas horarias.

## Qué hace

- **Hoy:** tu check-in con tres campos. Lo que escribes se guarda solo, así que puedes ir a otra vista y volver sin perderlo. Una vez enviado, marcas el estado de tus actividades (por hacer, en curso, listo).
- **Alertas de duplicidad:** si alguien escribió algo parecido, aparece la alerta con la explicación y el porcentaje. "Coordinar con X" te lleva al chat con el mensaje listo para enviar.
- **Chat del equipo:** conversación en tiempo real donde puedes mencionar a otras personas con `@`.
- **Feed:** lo que reportó cada persona, día por día, con filtro por persona y el estado de cada actividad.
- **¿Qué me perdí?:** resumen de un rango de fechas. "Mis vacaciones" pone el rango desde tu último check-in hasta hoy.
- **Decisiones:** las que detecta la IA y las que agregues a mano, con buscador.
- **Dashboard:** solo para el líder. Bloqueos, quién falta por reportar, alertas abiertas, rachas y precisión del detector.

Un bloqueo es algo que necesitas de otra persona para avanzar ("Esperando a Diego: el endpoint de pagos"). Si solo hacen algo parecido, la IA lo detecta sola.

## Instalación

Necesitas Node 20 o superior, un proyecto gratuito en [Supabase](https://supabase.com) y una key de [Google AI Studio](https://aistudio.google.com). Los comandos son para PowerShell.

**1. Instala las dependencias**

```powershell
npm install
```

**2. Crea la base de datos.** En Supabase abre el SQL Editor y ejecuta, en este orden, los archivos de `supabase/migrations/`:

1. `20260101000000_schema.sql`
2. `20260101000100_rls_and_functions.sql`
3. `20260101000200_decisions_insert_policy.sql`
4. `20260101000300_chat_and_item_status.sql`

**3. Configura las variables.** Copia el archivo de ejemplo y llénalo:

```powershell
Copy-Item .env.example .env
```

| Variable | Qué poner |
|---|---|
| `VITE_SUPABASE_URL`, `SUPABASE_URL` | La URL de tu proyecto de Supabase |
| `VITE_SUPABASE_ANON_KEY` | La key `anon` (pública) |
| `SUPABASE_SERVICE_ROLE_KEY` | La key `service_role`. Es secreta: solo en `.env` y en Vercel |
| `GEMINI_API_KEY` | Tu key de AI Studio. También secreta |
| `GEMINI_TEXT_MODEL` | Un modelo de texto del plan gratuito. Si uno se queda sin cuota prueba otro, por ejemplo `gemini-3.1-flash-lite` |
| `GEMINI_EMBED_MODEL`, `EMBED_DIM` | Modelo de embeddings y su dimensión (768, igual que la columna `vector(768)`) |
| `DUP_THRESHOLD` | Qué tan parecidas deben ser dos tareas para revisarlas (0.80) |

**4. Carga los datos de ejemplo**

```powershell
npm run seed
```

Crea "Equipo Nova", con seis personas y diez días de actividad. Con el plan gratuito de Gemini puede tardar varios minutos y algunos análisis pueden quedarse a medias por el límite de uso; se reintentan desde la app.

**5. Arranca el proyecto** en dos terminales:

```powershell
npm run dev:api
npm run dev
```

Abre http://localhost:5173.

### Usuarios de prueba

Todos usan la contraseña `PulseDemo2026!`.

| Usuario | Para qué sirve |
|---|---|
| `carla@nova.test` | Líder. Es la única que ve el dashboard |
| `sofia@nova.test` | Vuelve de vacaciones. Ideal para probar "¿Qué me perdí?" |
| `diego@nova.test`, `ana@nova.test`, `luis@nova.test`, `mateo@nova.test` | Miembros |

El código para unirse al equipo es `NOVA01`.

## Cómo está hecho

React, Vite, Tailwind y Motion en el frontend. Supabase pone la base de datos, el login, las reglas de acceso por fila y el tiempo real del chat, y pgvector guarda los vectores. La IA corre en funciones de Vercel para que la key de Gemini nunca llegue al navegador.

```mermaid
flowchart LR
  U[Usuario - React/Vite] -->|Auth + CRUD con RLS| SB[(Supabase Postgres + pgvector)]
  U -->|POST /api/checkins/analyze| VF[Vercel Functions]
  U -->|POST /api/catchup| VF
  VF -->|embeddings + texto| G[Gemini API]
  VF -->|service role| SB
```

Para detectar duplicados lo hago en dos pasos. Primero comparo el significado de cada tarea con las de los últimos siete días usando vectores, y solo a las candidatas se las paso a un modelo de lenguaje que decide si de verdad es el mismo trabajo. La IA propone y la persona confirma o descarta.

Decisiones que conviene tener presentes:

- Todo lo de IA pasa por dos funciones (`generateText` y `embed`), así que cambiar de proveedor no toca el resto del código.
- Si la IA falla, el check-in se guarda igual y el análisis queda pendiente con un botón para reintentar.
- El resumen de "¿Qué me perdí?" se guarda en caché para no gastar cuota.
- El límite de uso por persona vive en Postgres, porque en serverless la memoria no se comparte.
- No hay pruebas automáticas; la calidad se revisó con QA sobre el código y pruebas manuales.

## Limitaciones

- No se conecta con Jira, GitHub ni Slack, y cada persona pertenece a un solo equipo con dos roles posibles.
- No hay app móvil, aunque la web se adapta a pantallas pequeñas.
- El dashboard se oculta a los miembros solo en el frontend; las reglas de la base de datos no distinguen roles.
- Guardar un check-in no es una operación atómica y las fechas pueden desfasarse un día por la noche (el servidor trabaja en UTC).
- El detector genera algunos falsos positivos: con los datos demo encontró 2 de 3 duplicados plantados y marcó varios pares de más.

## Próximos pasos

Integraciones con GitHub, Jira y Slack, búsqueda por significado en todo el historial, avisos por webhook cuando aparezca una alerta y métricas de productividad.
