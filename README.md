# 🐂 Rancho App

Sistema integral de gestión ganadera con sitio público de venta, diseñado específicamente para ranchos mexicanos especializados en **producción de ganado de alta genética mediante transferencia embrionaria**.

Una sola aplicación cubre dos audiencias:

- **Sitio público** (`/`, `/catalogo`, `/genetica`, etc.) — vitrina del rancho con animales en venta, pedigree, y contacto por WhatsApp.
- **Panel interno** (`/dashboard`, `/animales`, `/embriones`, etc.) — gestión completa con roles ADMIN, EMPLEADO y VETERINARIO.

---

## 🧱 Stack técnico

| Capa | Tecnología |
|---|---|
| Framework | **Next.js 15** (App Router) + React 19 + TypeScript |
| Base de datos | **PostgreSQL 16** |
| ORM | **Prisma 5** |
| Autenticación | **NextAuth.js v5 (Auth.js)** con credenciales + JWT |
| UI | **Tailwind CSS** + componentes propios al estilo shadcn |
| Validación | **Zod** en cada API route |
| Fechas | **date-fns** con locale `es` |
| Gráficas | **Recharts** |
| Contraseñas | **bcryptjs** (10 rounds) |
| Contenedores | **Docker Compose** |
| Idioma UI | Español de México |
| Moneda | MXN (`$1,234.56 MXN`) |

---

## 🚀 Cómo levantar el proyecto

### Opción A — Con Docker (recomendado)

Necesitas Docker Desktop corriendo.

```powershell
cd C:\Users\jarc2\proyectoganadera\rancho-app

# 1) Genera un secret para NextAuth (puedes usar cualquier string largo)
$env:NEXTAUTH_SECRET = "cambia-esto-por-un-secret-largo-y-aleatorio"

# 2) Levanta todo (Postgres + app)
docker compose up --build
```

Espera ~2 min la primera vez (descarga imagen, instala deps, corre migraciones, ejecuta seed). Cuando veas:

```
✅ Seed completado exitosamente.
▲ Next.js 15.x.x   - Local: http://localhost:3000
```

abre **http://localhost:3000**.

### Opción B — Local sin Docker

Necesitas Node 20+ y un PostgreSQL corriendo (puede ser local o un Postgres en Docker).

```powershell
cd C:\Users\jarc2\proyectoganadera\rancho-app

# 1) Variables de entorno
Copy-Item .env.example .env.local
# Edita .env.local y ajusta DATABASE_URL si tu Postgres no está en localhost:5432

# 2) Dependencias
npm install

# 3) Migraciones + seed
npx prisma migrate dev --name init
npx prisma db seed

# 4) Servidor de desarrollo
npm run dev
```

Abre **http://localhost:3000**.

---

## 🔑 Credenciales de prueba

Después del seed están listas estas tres cuentas:

| Rol | Email | Contraseña |
|---|---|---|
| 👑 **Administrador** | `admin@rancho.com` | `admin123` |
| 🤠 **Empleado** | `empleado@rancho.com` | `empleado123` |
| 🩺 **Veterinario** | `veterinario@rancho.com` | `vet123` |

Login en **`/auth/login`**.

### Permisos por rol (resumen)

- **ADMIN:** todo (incluye costos, precios, reportes, usuarios, configuración).
- **EMPLEADO:** ver y editar animales, registrar pesajes, marcar eventos como hechos. **No ve costos, precios ni reportes financieros.**
- **VETERINARIO:** historial clínico, tratamientos, diagnósticos en eventos, calendario.

Definidos en `src/lib/permissions.ts`.

---

## 📁 Estructura del proyecto

```
rancho-app/
├── docker-compose.yml         # Postgres + app
├── Dockerfile                 # Imagen Next.js dev
├── prisma/
│   ├── schema.prisma          # Esquema completo (Animal, Embrion, Evento, etc.)
│   └── seed.ts                # 20 animales, 6 razas, 5 embriones, 10 eventos…
├── public/uploads/            # Fotos subidas (creado al primer upload)
└── src/
    ├── app/
    │   ├── (public)/          # Sitio público — Home, Catálogo, Nosotros, Genética, Contacto
    │   ├── (admin)/           # Panel interno — Dashboard, Animales, Embriones, etc.
    │   ├── auth/login/        # Pantalla de login
    │   └── api/               # 20+ endpoints REST
    ├── components/
    │   ├── public/            # Navbar, Footer, AnimalCard
    │   ├── admin/             # Sidebar, AnimalForm
    │   └── providers/
    ├── lib/
    │   ├── prisma.ts          # Singleton Prisma
    │   ├── auth.ts            # Configuración NextAuth v5
    │   ├── permissions.ts     # Matriz de permisos por rol
    │   ├── eventos-generator.ts  # ✨ Auto-genera eventos al cambiar estatus reproductivo
    │   └── utils.ts           # Formatear moneda/fecha + etiquetas en español
    ├── types/index.ts
    └── middleware.ts          # Redirige login + valida acceso por ruta
```

---

## 🧬 Modelo de datos (corazón del proyecto)

### Entidades principales

- **`Animal`** — todo bovino del rancho. Categorías: DONADORA, RECEPTORA, SEMENTAL, CRIA, NOVILLA, ENGORDA. Tiene auto-relación recursiva para `padre`/`madre` (pedigree).
- **`Raza`** — Brahman, Brangus, Angus, Wagyu, Charolais, Beefmaster, etc.
- **`LineaGenetica`** — linajes específicos (ej. JDH, Tajima Wagyu).
- **`Embrion`** — inventario congelado, vinculado a su donadora y toro (propio o externo).
- **`Evento`** — sincronizaciones, transferencias, diagnósticos, partos, vacunas, etc.
- **`Tratamiento`** — historial clínico individual.
- **`Pesaje`** — evolución de peso.
- **`Usuario`** — con rol ADMIN/EMPLEADO/VETERINARIO.
- **`ConfiguracionRancho`** — datos del rancho que aparecen en el sitio público.

### Lógica especial: generador automático de eventos

Cuando cambia el `estatusReproductivo` de un animal, `src/lib/eventos-generator.ts` crea automáticamente los eventos futuros que tocan:

| Cambio de estatus | Eventos auto-generados |
|---|---|
| → **TRANSFERIDA** | Diagnóstico de gestación a +30 días |
| → **PRENADA_CONFIRMADA** | Reconfirmación +60d, vacuna pre-parto +210d, revisión +270d, parto +280d |
| → **LACTANDO** | Revisión post-parto +7d, evaluación de descanso +60d |

### Lógica especial: recordatorios automáticos 🔔

Un cron (servicio `cron` en Docker Compose, cada hora) dispara `POST /api/cron/recordatorios`, que revisa los eventos no completados y **envía avisos por WhatsApp y/o email** según la cercanía del evento:

| Tipo de evento | Avisa… |
|---|---|
| **Parto** | 7 días antes, 1 día antes y el mismo día |
| Diagnóstico de gestación, vacunación, desparasitación | 3 días antes y el mismo día |
| Transferencia de embrión, sincronización | 1 día antes y el mismo día |
| Resto de tipos | 1 día antes y el mismo día |
| Cualquier evento **vencido sin completar** | un aviso de "ATRASADO" |

Detalles de funcionamiento:

- **Idempotente:** cada aviso queda registrado en la tabla `Recordatorio` con unicidad por (evento, hito, canal); correr el cron varias veces al día no duplica mensajes. Los envíos fallidos se **reintentan** en la siguiente corrida.
- **Destinatarios:** usuarios activos con rol ADMIN o VETERINARIO (email y, si tienen, teléfono) + los números de `RECORDATORIOS_WHATSAPP`.
- **Canales** (se activan por variables de entorno, ver `.env.example`):
  - **WhatsApp** — WhatsApp Cloud API de Meta (`WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`). Para mensajes iniciados por el negocio Meta exige una plantilla aprobada (`WHATSAPP_TEMPLATE`).
  - **Email** — Resend (`RESEND_API_KEY`, `RECORDATORIOS_EMAIL_FROM`).
  - **Consola** — fallback automático si no hay credenciales: los avisos se imprimen en el log del servidor y quedan en BD (ideal para probar).
- **Seguridad:** el endpoint exige `Authorization: Bearer $CRON_SECRET`.
- **Disparo manual** (útil para probar):

```powershell
curl -X POST -H "Authorization: Bearer dev_cron_secret_cambiame" http://localhost:3000/api/cron/recordatorios
```

La lógica de qué avisar (hitos y mensajes) es pura y vive en `src/lib/recordatorios.ts`; los canales en `src/lib/notificaciones/`. Tests: `npm test`.

---

## 📡 Endpoints principales

### Públicos (sin auth)

```
GET  /api/ventas                  # Animales en venta (filtros: raza, categoria, sexo, calidad, precio)
GET  /api/ventas/[id]             # Ficha pública (sin costos)
GET  /api/razas                   # Catálogo de razas
GET  /api/configuracion/publica   # Datos del rancho para el sitio
```

### Autenticados

```
POST /api/auth/[...nextauth]      # Login con credenciales

GET    /api/animales              # Filtros: q, raza, categoria, estatus, ubicacion, calidad
POST   /api/animales              # Crear (ADMIN/EMPLEADO)
GET    /api/animales/[id]         # Ficha completa (eventos, tratamientos, pesajes, pedigree)
PATCH  /api/animales/[id]         # Editar (ADMIN/EMPLEADO; EMPLEADO no edita precio/venta)
DELETE /api/animales/[id]         # Borrado lógico (ADMIN)
GET    /api/animales/[id]/pedigree   # Árbol genealógico 3 generaciones

GET, POST          /api/razas
GET, POST          /api/lineas-geneticas
GET, POST          /api/embriones
GET, POST          /api/eventos
GET                /api/eventos/hoy         # Pendientes hoy + próximos 7 días + atrasados
PATCH, DELETE      /api/eventos/[id]
GET, POST          /api/tratamientos
GET, POST          /api/pesajes

GET                /api/reportes/prenez     # Tasa por mes (últimos 6m)
GET                /api/reportes/costos     # Costos por animal
GET                /api/reportes/genetica   # Distribución por raza/calidad + top donadoras

GET, POST, PATCH, DELETE  /api/usuarios
GET, PATCH         /api/configuracion
POST               /api/upload              # Subida de imágenes (devuelve URL pública)

POST               /api/cron/recordatorios  # Motor de recordatorios (auth: Bearer CRON_SECRET, no sesión)
```

Todos validan rol con `requirePermiso(...)` y entrada con Zod.

---

## 🎨 Páginas

### Sitio público
- `/` — Home con hero, qué es transferencia embrionaria, razas destacadas, animales en venta.
- `/nosotros` — Historia, misión.
- `/genetica` — Razas y líneas genéticas trabajadas.
- `/catalogo` — Grid filtrable de animales en venta.
- `/catalogo/[id]` — Ficha pública con galería, datos, pedigree visual y botón WhatsApp pre-rellenado.
- `/contacto` — Datos + formulario que abre WhatsApp.

### Panel admin (protegido por middleware)
- `/dashboard` — KPIs, eventos pendientes hoy, atrasados, próximos partos.
- `/animales`, `/animales/nuevo`, `/animales/[id]`, `/animales/[id]/editar`.
- `/razas`, `/lineas-geneticas`, `/embriones` (con filtro por estatus).
- `/eventos` — Vista lista o calendario, filtros por tipo y estado.
- `/tratamientos` (ADMIN/VET).
- `/ventas` (ADMIN) — totales en MXN por estatus.
- `/reportes` (ADMIN) — gráficas con Recharts.
- `/usuarios` (ADMIN), `/configuracion` (ADMIN).

---

## 🛠️ Cómo extender

### Agregar una nueva raza
Vía UI: ADMIN entra a `/razas` → "Nueva raza".
Vía API: `POST /api/razas` con `{ nombre, origen, descripcion, caracteristicas }`.
Vía seed: agrégala en `prisma/seed.ts` y vuelve a correr `npx prisma db seed`.

### Agregar un nuevo tipo de evento
1. Edita `enum TipoEvento` en `prisma/schema.prisma`.
2. Corre `npx prisma migrate dev --name nuevo_tipo_evento`.
3. Agrega su etiqueta en `etiquetaTipoEvento` en `src/lib/utils.ts`.
4. Si necesita auto-generación, agrega la regla en `src/lib/eventos-generator.ts`.

### Agregar un nuevo rol
1. Edita `enum Rol` en `prisma/schema.prisma`.
2. Migra.
3. Agrega su matriz de permisos en `src/lib/permissions.ts` (`permisos`).
4. Agrega su lista de rutas accesibles en `rutasAdminPorRol`.
5. Filtra los items del `Sidebar` en `src/components/admin/Sidebar.tsx`.

---

## 🐛 Troubleshooting

**Error `Can't reach database server`** al levantar Docker:
- Espera 10–20 segundos más. Postgres tarda en aceptar conexiones la primera vez.
- Verifica que el puerto 5432 no esté ocupado: `Get-NetTCPConnection -LocalPort 5432`.

**Error `prisma generate` en Windows local:**
- Asegúrate de tener `OPENSSL` instalado o usa la opción Docker.
- Borra `node_modules` y `npx prisma generate` de nuevo.

**El login dice "Email o contraseña incorrectos" pero las creds son correctas:**
- ¿Corriste el seed? `npx prisma db seed` (o reinicia Docker para que lo corra solo).
- Verifica que `NEXTAUTH_SECRET` esté definido.

**Las fotos subidas no se muestran:**
- En desarrollo se guardan en `public/uploads/`. Si usas Docker, esa carpeta está en el volumen montado, así que persisten entre reinicios.

---

## 📝 Notas

- **Pedigrees**: el modelo soporta árboles ilimitados con auto-relación recursiva, pero la UI pública renderiza 3 generaciones para no abrumar al comprador.
- **Decimal vs number**: en BD las cantidades de dinero son `Decimal(10,2)`; en JSON viajan como string, en UI se renderizan con `formatearMoneda()`.
- **Borrado de animales**: nunca elimina físico — marca `activo = false`. El historial se conserva.
- **Empleado y costos**: el endpoint `/api/animales/[id]` sanitiza la respuesta para EMPLEADO (nullea `precioVenta` y vacía `tratamientos`).

---

## 📜 Licencia

Uso interno del rancho. No distribuir.
