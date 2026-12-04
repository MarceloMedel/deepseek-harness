# SPEC-037 — Formatos de imagen aceptados declarados por el despliegue

Estado: En implementación
Fase: 37
Commit base: se registra al aprobar

## Objetivo

Una imagen de un formato que el endpoint del despliegue no acepta se rechaza antes
de entrar al historial de la sesión, con un mensaje que nombra los formatos
admitidos y la conversión necesaria. La sesión sigue siendo utilizable después del
rechazo.

## Contexto

El 2026-12-02 una sesión quedó inutilizable al leer un GIF con `read_image`: el
endpoint OpenAI-compatible del despliegue (`http://host.docker.internal:11434/v1`,
ruta `ollama`) rechaza `image/gif` con `400 invalid image input`, mientras acepta
PNG, JPEG y WebP con los mismos bytes. El bloque de imagen es historial durable, así
que cada petición posterior reenvió el GIF y volvió a fallar: el turno murió con
`INVALID_REQUEST` y toda la sesión quedó bloqueada.

La causa es una asimetría entre lo que el almacén de adjuntos admite y lo que el
endpoint acepta. `dsh-attachment-local` fija `mediaTypes` en el código con los
cuatro formatos que sabe decodificar, y ese valor gobierna la admisión de adjuntos y
la previsualización del cliente, pero ninguna capa lo contrasta contra la capacidad
del endpoint. El handoff de origen lo documentó al revés —"Formatos aceptados: PNG,
JPEG, WebP, GIF"— porque leyó el allowlist propio en lugar de medir el endpoint.

Medición que sostiene la decisión de granularidad: los tres modelos del despliegue
rechazan GIF por `/v1` y aceptan PNG. El rechazo pertenece al endpoint, no al
modelo, así que la declaración vive en la fila del almacén de adjuntos y no en cada
modelo.

## Alcance

- `mediaTypes` de `@deepseek-ai/dsh-attachment-local` deja de ser constante y pasa a
  ser un campo de `Config` validado, con los cuatro formatos como valor por defecto.
- La admisión del almacén (`validateImage` y `saveImage`) aplica el conjunto
  configurado y falla con `IMAGE_TYPE_NOT_ACCEPTED`. Es el único punto que decide,
  así que cubre la carga desde la GUI y la lectura por herramienta a la vez.
- `read_image` nombra los formatos configurados en su descripción model-facing y en
  el rechazo, y sugiere la conversión.
- El texto de error del cliente interpola los formatos configurados en lugar de
  fijar PNG, JPG, WebP y GIF.
- La capa de parche del perfil (`$DSH_HOME/profiles/web/cordis.patch.yml`) declara
  `mediaTypes` con los tres formatos que el endpoint acepta, y `mdl/docker/README.md`
  documenta la fila y su comprobación.
- El handoff de origen corrige el dato equivocado.

## Fuera del alcance

- Saneamiento automático de una sesión ya envenenada: quitar una imagen del
  historial durable cambia contenido model-visible, y la decisión de qué se descarta
  no tiene dueño actual. La recuperación de la sesión afectada se hace como
  operación de datos, no como comportamiento del producto.
- Detección del formato soportado por el endpoint: sigue siendo una declaración, por
  la misma razón que `input` en `SPEC-025`: nada interroga al endpoint sobre sus
  modalidades.
- Ampliar los formatos decodificables (SVG, AVIF, BMP, HEIC, TIFF): el detector de
  bytes solo conoce cuatro.
- Formatos por modelo: la medición muestra que el límite es del endpoint.

## Requisitos y validación prevista

| ID | Requisito observable | Comprobación |
|---|---|---|
| `FMT-01` | Sin configuración, el despliegue sigue admitiendo PNG, JPEG, WebP y GIF | Test del paquete: valor por defecto de `mediaTypes` |
| `FMT-02` | Con `mediaTypes` sin GIF, `read_image` sobre un `.gif` falla antes de leer bytes y nombra los formatos admitidos | Test del paquete en `dsh-tool-fs` |
| `FMT-03` | Con `mediaTypes` sin GIF, la carga de un GIF desde la GUI falla con `IMAGE_TYPE_NOT_ACCEPTED` y no escribe objeto durable | Test del host: `validateImage` y `saveImage` rechazan |
| `FMT-04` | Una imagen ya almacenada se sigue leyendo aunque el formato se haya retirado de la configuración | Test del paquete: lectura por referencia con conjunto reducido |
| `FMT-05` | La descripción de `read_image` nombra exactamente los formatos configurados | Snapshot de esquemas de herramienta |
| `FMT-06` | Un `mediaTypes` vacío o con un formato desconocido se rechaza al cargar la configuración | Test del paquete: validación de `Config` |
| `FMT-07` | El texto de rechazo del cliente nombra los formatos configurados en inglés y español | Test del cliente: `attachmentErrorText` |
| `FMT-08` | La sesión sigue siendo utilizable después de un rechazo de formato | Validación manual en la GUI |

## Restricciones

- `MDL-VALID-01`: toda comprobación no ejecutada se reporta como pendiente.
- `MDL-IDENT-02`: los nombres de paquete, claves de configuración y códigos de error
  conservan la forma de upstream.
- El valor por defecto no cambia el comportamiento de una instalación sin
  configuración: una declaración explícita es la que restringe.

## Implementación prevista

`packages/attachment/attachment-local` (conjunto soportado, `Config`, admisión),
`packages/fs/tool-fs` (descripción y mensajes de `read_image`),
`packages/client/ui-conversation` (etiqueta de error y catálogos de idioma), y la
capa de parche del perfil en el volumen. Documentación propietaria en los README de
los paquetes, más la nota de agente del cambio.

Una sección de ajustes de usuario quedó descartada después de implementarla:
`installSettingsSection` usa `ctx.inject`, lo que vuelve asíncrono el arranque de un
plugin que es una clase de servicio, y el arnés de invariantes monta entonces su
almacén de prueba bajo el mismo contexto raíz y falla con dos proveedores de
`attachments`. La política viaja en la capa de composición, que ya vive en el
volumen y no obliga a reconstruir la imagen.

## Validación ejecutada

Entorno: contenedor del despliegue, 2026-12-02, sobre el árbol de trabajo del repo
(commit base `83d60dd758`). `pnpm` no está disponible en este contenedor —corepack no
puede crear su caché bajo `$HOME`— así que las compuertas se ejecutaron con `npm run`
o con el binario equivalente de `node_modules/.bin`.

| Comprobación | Resultado | Evidencia |
|---|---|---|
| `FMT-01` formatos por defecto | Pasa | `attachment-local/tests/index.spec.ts`: `mediaTypes` resuelve los cuatro; `LocalAttachmentStore.Config({dshHome})` los devuelve |
| `FMT-02` rechazo de `read_image` | Pasa | `tool-fs/tests/read-image.spec.ts`: `.gif` bajo un almacén sin GIF falla antes de I/O y nombra PNG/JPEG/WebP |
| `FMT-03` rechazo en la carga del host | Pasa | `api-proxy-models.spec.ts`: `attachment-error` con `reason: IMAGE_TYPE_NOT_ACCEPTED` y `saveImage` sin llamadas; `attachment-local/tests/store.spec.ts`: sin objeto ni bucket escrito |
| `FMT-04` lectura de un formato retirado | Pasa | `attachment-local/tests/store.spec.ts`: se guarda con el conjunto completo, se lee con el conjunto reducido |
| `FMT-05` descripción de la herramienta | Pasa | `tool-fs/tests/read-image.spec.ts` (conjunto por defecto y reducido) y snapshot `read-image` sin cambios |
| `FMT-06` configuración inválida | Pasa | `attachment-local/tests/index.spec.ts`: `mediaTypes: []` y un formato desconocido rechazan en el esquema |
| `FMT-07` texto del cliente | Pasa | `ui-conversation/tests/image-labels.client.spec.tsx`: inglés y español interpolan el conjunto proyectado |
| `FMT-08` sesión utilizable tras el rechazo | Pendiente | Requiere la imagen reconstruida: el proceso vivo ejecuta `/app`, que no lleva este cambio |
| Typecheck del repo | Pasa | `npm run typecheck` (build de host + `tsc -b tsconfig.client.json`) |
| Suites de GUI y host | Pasa | `npx vitest run packages/client packages/host`: 285 archivos, 3868 pruebas |
| Cobertura de los archivos tocados | Pasa | `image.ts`, `index.ts` y `store.ts` de `attachment-local` al 100 % de sentencias, ramas, funciones y líneas; `fs/tool-fs/src` al 100 % |
| Snapshots de `read-image` | Pasa | `vitest run --config vitest.snapshot.config.ts -t read.image`: 2 pasan, sin cambios esperados |
| Catálogos generados | Pasa | `gen-tool-catalog --check` y `gen-config-catalog --check`, con `docs/config-catalog.md` regenerado |
| Enlaces del Markdown | Pasa | `verify-md-links`: 978 archivos |
| Compuertas de documentación | Parcial | `run-gates doc-sync`: 22 pasan; `docs:build` falla con `exit 127` porque invoca `pnpm`, que no existe en este contenedor |
| Lint | Parcial | `run-oxlint`: 0 errores en los archivos de este cambio; quedan 3 errores de espacios finales en `scripts/install-lefthook.spec.ts`, que no modifica esta fase |
| Composición del despliegue | Pasa | `dsh --profile web --dump-config` muestra la fila `attachment-local` con los tres formatos |
| Ejercicio real contra el endpoint | Pasa | PNG, JPEG y WebP responden `200` por `/v1` con los tres modelos; `image/gif` responde `400 invalid image input`; los mismos bytes con etiqueta `image/png` pasan |

## Resultado y pendientes

- Resultado: la política de formatos se declara por despliegue y la admisión la
  aplica en el único punto que decide, con las dos superficies model-facing
  alineadas al conjunto configurado. El valor por defecto no cambia el
  comportamiento existente y el snapshot de la herramienta no se movió.
- Pendientes: ejercitar `FMT-08` sobre la imagen reconstruida y reemplazar el log de
  la sesión afectada, reparado en `tmp/session-repair/` con el bloque de GIF
  sustituido por el rechazo y las 939 líneas restantes intactas.
- Excepciones aceptadas: esta fase no toca la sección de ajustes de usuario (ver
  «Implementación prevista»); retirar un formato desde el despliegue necesita la
  capa de parche del perfil y un reinicio, no una edición en caliente.
- Decisión de salida: sigue en implementación hasta la validación en la GUI.
