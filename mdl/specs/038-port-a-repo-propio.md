# SPEC-038 — Port a un repositorio propio con la versión simplificada en uso

Estado: En implementación
Fase: 38
Commit base: a5ae147ce1

## Objetivo

Un repositorio nuevo, `mdl-harness`, contiene solo la aplicación que se usa: el perfil `web`, la superficie del agente del preset `standard`, los siete plugins propios, las skills y la capa de despliegue. Ese repositorio construye la imagen, corre en `dsh.devmedel.com` con paridad funcional y sustituye al fork de DSH, que queda archivado de solo lectura.

## Contexto

El repositorio actual es un fork de DSH con su historia completa: 12.444 commits, 231 paquetes en el workspace y 219 manifiestos de paquete. El trabajo propio dentro del código de upstream son 27 commits que tocan 1.146 archivos, y uno solo de ellos (`feat(i18n): ship English and Spanish, remove Chinese`) explica 1.011 archivos y 19.420 líneas borradas. La capa propia —documentación, despliegue, plugins y skills— son 101 commits en `mdl/`.

Dos mediciones gobiernan el alcance. La primera: recortar por grafo de imports no sirve, porque `apps/cli` importa 202 de 231 paquetes al empaquetar todos los perfiles a la vez; el recorte tiene que ser por composición. La segunda: el peso no es el problema, porque los archivos trackeados son 5.681 y 40,3 MB —el árbol de trabajo lo inflan `node_modules`, `.pnpm-store` y `tmp/`, y el `.git` de 391 MB se resuelve conservándolo—; lo que sobra es superficie que hay que entender y validar.

El producto en uso no es el fork completo: es `dsh --profile web` con siete bundles publicados por `install.sh` en el volumen, tres overlays opcionales, skills publicadas en `$DSH_HOME/skills`, SearXNG como motor de búsqueda y dos servidores MCP.

## Decisiones cerradas

Las ocho decisiones se tomaron antes de escribir esta especificación, comparando alternativas con su costo medido.

| # | Tema | Decisión |
|---|---|---|
| 1 | Forma del repo y relación con upstream | Copia recortada del monorepo con la base congelada; sin merges de upstream |
| 2 | Objetivo del recorte | Perfil único `web`, en pasos verificables; la superficie del agente no se toca |
| 3 | Historia y repo actual | Historia completa con los 12.444 commits; el repo actual se archiva en solo lectura |
| 4 | Superficies que se van | Grupos A y B; notas podadas a `implemented/`; `docs/` núcleo conservado; `packages/web` completo conservado |
| 5 | Plugins propios | Root `plugins/` con régimen mínimo, sin `install.sh`, composición en el repo, skills desde la imagen |
| 6 | Nombres | Nada de upstream se renombra; los siete plugins estrenan scope `@mdl/*` |
| 7 | Gates | Unitarios sí, snapshots podados a lo propio, e2e solo la ruta propia, sin stress ni perf, núcleo de estáticos sin Windows, cobertura 100% solo en lo propio |
| 8 | Terminado y migración | Paralelo con copia del volumen; adoptar y retirar en el mismo cambio |

## Alcance

- Repositorio nuevo, privado, con la historia completa y los mismos SHA, más `LICENSE`, `THIRD_PARTY_NOTICES.md` y una nota de procedencia con el repo y el commit de origen en el `README`.
- Layout del repositorio nuevo: `apps/`, `packages/`, `plugins/`, `vendor/`, `native/`, `docker/` (antes `mdl/docker/`), `specs/` (antes `mdl/specs/`), `docs/`, `examples/`, `.agents/notes/implemented/`, y en la raíz `PRODUCT_SPEC.md`, `ROADMAP.md`, `VPS_HANDOFF.md`, `AGENTS.md` y `README.md`.
- Borrado del grupo A: `packages/acp`, `packages/sdk`, `packages/hooks`, `packages/lsp`, `packages/e2b`, los subagentes externos (`subagent-claude-code`, `subagent-codex`, `subagent-acp`, `subagent-dsh-sdk`), los tres paquetes de `examples/` que son demos, `cordis-plugin-logger-console`, `session-persistence-sqlite`, `storage-sqlite`, `python/` y `website/`.
- Borrado del grupo B: `packages/bundle/headless`, `pwsh-local`, `pwsh-sandbox`, `tool-pwsh`, `terminal`, `terminal-bash`, `tool-bash-persistent`, `tmux-context`, `schedule`, `tool-str-replace-editor`, `llm-mock-server` y `loader-smoke`, con la composición reescrita para un perfil único `web`.
- Poda de `.agents/notes` a `implemented/` y de `docs/` a los documentos que explican el código que sobrevive, borrando `docs/subsystems/` de lo que se va y los catálogos generados.
- Los siete plugins pasan a `plugins/` como miembros del workspace con scope `@mdl/*`, sin `install.sh`, compuestos por el `cordis.patch.yml` del bundle web del repositorio, y las skills se sirven desde la imagen.
- Régimen de gates resultante: unitarios, snapshots podados a las superficies propias, e2e de la ruta propia, pruebas de cliente sin stress ni perf, el núcleo de gates estáticos y cobertura por archivo solo en los paquetes propios o tocados.
- Migración del despliegue vivo en paralelo con copia del volumen, con los volúmenes declarados por `name:` explícito en el compose, y retirada del despliegue anterior en el mismo cambio.

## Fuera del alcance

- La superficie del agente: el preset `standard` conserva sus 24 plugins y herramientas. Recortarla es un cambio de producto con su propia especificación.
- Cualquier integración futura de upstream: la base queda congelada y una actualización sería un port puntual, no un merge.
- El renombrado de `dsh`, `@deepseek-ai/*` o `DSH_*`, y la publicación del producto en npm.
- Optimizar el tamaño de la imagen, que hoy ronda 4,2 GB y ya estaba pendiente antes de este cambio.
- Un tag local de release y el trabajo de producto posterior al port.

## Requisitos y validación prevista

| ID | Requisito observable | Comprobación |
|---|---|---|
| `PRT-01` | El repo nuevo conserva los 12.444 commits y los SHA originales | `git rev-list --count HEAD` y `git cat-file -e 7a230a895b` en el clon nuevo |
| `PRT-02` | `LICENSE`, `THIRD_PARTY_NOTICES.md` y la nota de procedencia están presentes | Lectura del `README` y `git ls-files` |
| `PRT-03` | El layout nuevo existe y ninguna ruta de `mdl/` sobrevive | `find` sobre el árbol y `git grep '\bmdl/docker\b'` |
| `PRT-04` | El grupo A ya no está y el build sigue verde | `pnpm install --frozen-lockfile && pnpm run build` |
| `PRT-05` | Existe un solo perfil de arranque: `web` | `dsh --help` lista un perfil y `packages/bundle/headless` no existe |
| `PRT-06` | El workspace queda por debajo de 190 paquetes | `ls -d packages/*/* plugins/* \| wc -l` |
| `PRT-07` | Las notas quedan en `implemented/` y `docs/` conserva el núcleo | `ls .agents/notes` y `git ls-files docs/` |
| `PRT-08` | Los siete plugins son miembros del workspace `@mdl/*` y no queda ningún `install.sh` | `pnpm ls -r --depth -1` y `git ls-files '*install.sh'` |
| `PRT-09` | Las skills se sirven desde la imagen y no desde el volumen | Arranque sobre un volumen limpio y `ls $DSH_HOME/skills` vacío |
| `PRT-10` | Quedan dos configuraciones de vitest | `ls vitest*.ts` |
| `PRT-11` | El árbol de trabajo queda por debajo de 2 GB tras install y build | `du -sh .` dentro del clon |
| `PRT-12` | Los gates del núcleo pasan: typecheck, lint, `verify-cordis-config`, `verify-config-catalog`, knip | Ejecución de los cinco |
| `PRT-13` | La cobertura por archivo se aplica solo a los paquetes propios o tocados | Lectura de la configuración y ejecución de `test:coverage` |
| `PRT-14` | Un clon limpio construye la imagen y el contenedor queda sano | `docker compose up -d --build` y `compose ps` |
| `PRT-15` | El compose declara los volúmenes por `name:` y conserva el nombre de proyecto | Lectura del compose y `docker volume ls` con los nombres previos |
| `PRT-16` | La imagen del port usa etiqueta propia y la anterior sigue disponible para volver atrás | `docker image ls` con las dos etiquetas antes del corte |
| `PRT-17` | Paridad funcional de los catorce puntos del runbook sobre la copia del volumen | Runbook de la sección de migración, ejecutado en el proyecto paralelo |
| `PRT-18` | Paridad en el teléfono por `dsh.devmedel.com` con Cloudflare Access | Validación manual en el teléfono sobre el hostname público |
| `PRT-19` | El plano privilegiado responde por loopback y devuelve `403` por el hostname público | `curl` a `settings.*` por las dos vías |
| `PRT-20` | `backup.sh` y `restore.sh` funcionan desde las rutas nuevas, y el cron apunta a la ruta nueva | Ejecución de ambos y lectura de la entrada de cron |
| `PRT-21` | Tras la retirada, el volumen solo conserva datos: sin `profiles` ni `skills` | `ls $DSH_HOME` en el contenedor |
| `PRT-22` | Una sesión sobrevive a la recreación del contenedor | Crear sesión, `compose up -d --force-recreate`, reabrirla |
| `PRT-23` | El repo anterior queda archivado y el nuevo documenta que las citas históricas apuntan allí | Estado del repo en GitHub y nota en el `README` |
| `PRT-24` | `AGENTS.md` y `VPS_HANDOFF.md` describen el repositorio nuevo, no el fork | Lectura de ambos |

## Restricciones

- `MDL-IDENT-01` y `MDL-IDENT-02`: el producto visible es `MDL-HARNESS`; los paquetes `@deepseek-ai/*`, el comando `dsh`, las variables `DSH_*` y las claves internas conservan compatibilidad con upstream.
- `MDL-SEC-01`: ninguna credencial entra al repositorio, a la imagen, a las capturas ni a los registros de validación. `mdl/docker/.env` sigue fuera de Git y esa regla viaja con la carpeta.
- `MDL-SEC-02`: la migración no relaja la exposición ni el sandbox. El plano privilegiado sigue solo por loopback salvo aserción de Access verificada.
- `MDL-DATA-01`: la configuración, los proyectos y el estado persistente sobreviven al reinicio y a la recreación del contenedor. El cambio de repositorio no puede crear volúmenes nuevos y vacíos.
- `MDL-DOCKER-01` y `MDL-DOCKER-02`: usuario no root, sin privilegios innecesarios y sin el socket de Docker del host.
- `MDL-ENV-01`: la instancia viva no se modifica hasta el corte, y el corte ocurre después de que la lista de paridad pase sobre la copia del volumen.
- `MDL-VALID-01`: una comprobación no ejecutada se registra como pendiente y nunca como exitosa.
- `MDL-UPSTREAM-01` queda acotada por la decisión 1: la base se congela, así que esta regla se satisface por ausencia de integración y no por merges periódicos.
- El gate de cobertura por archivo debe reajustarse en el mismo cambio en que se borran paquetes; un borrado que deje el gate en rojo no puede llegar a `main`.

## Implementación prevista

Ocho fases, cada una con criterio de salida verificable. El port se hace en el repositorio nuevo, no en el actual; el actual solo recibe esta especificación y la fila del roadmap.

| Fase | Trabajo | Criterio de salida |
|---|---|---|
| 0 | Precondiciones: empujar los tres commits locales a `origin/main`, decidir el destino de `informes/` y `pruebas-imagenes/`, registrar el SHA de origen y el estado del despliegue vivo | `origin/main` igual a `main` y el backup más reciente verificado |
| 1 | Crear el repositorio nuevo con la historia completa, el layout y la procedencia | `PRT-01`, `PRT-02`, `PRT-03` |
| 2 | Borrar el grupo A y podar notas y documentación | `PRT-04`, `PRT-06`, `PRT-07` con el build verde |
| 3 | Perfil único `web`: quitar `base`/headless y las filas que solo servían al TUI, con la composición reescrita | `PRT-05` y arranque del perfil verificando la composición fila por fila |
| 4 | Plugins a `plugins/` como `@mdl/*`, sin `install.sh`, con la composición en el repositorio y las skills desde la imagen | `PRT-08`, `PRT-09` y el `check.mjs` de los siete en verde |
| 5 | Régimen de gates y documentación propia: `AGENTS.md`, `README` y el ajuste de las skills del repositorio que dependían de gates retirados | `PRT-10` a `PRT-13` y `PRT-24` |
| 6 | Migración del despliegue vivo en paralelo, con copia de volúmenes y validación de los catorce puntos | `PRT-14` a `PRT-20` |
| 7 | Retirada: archivar el repositorio anterior, limpiar el volumen, actualizar cron y documentación | `PRT-21`, `PRT-22`, `PRT-23` |

## Runbook de migración

El corte se hace en paralelo, con el proyecto Compose nuevo sobre un puerto propio y una copia de los volúmenes, para que la instancia viva no se entere de un fallo.

1. Registrar el estado del despliegue vivo: SHA del checkout que ejecuta la imagen, IDs de `mdl-harness:local`, nombres y tamaño de los volúmenes `mdl-harness_mdl-dsh-home`, `mdl-harness_mdl-workspace` y `mdl-harness_searxng-cache`, y el backup más reciente con su manifiesto.
2. Etiquetar la imagen actual como `mdl-harness:prev` para que el rollback exista de verdad.
3. Construir la imagen del repositorio nuevo como `mdl-harness:port` sin tocar `mdl-harness:local`.
4. Copiar los volúmenes con `backup.sh` y restaurarlos en un par de volúmenes de ensayo.
5. Levantar el proyecto paralelo en otro puerto con los volúmenes de ensayo y recorrer los catorce puntos.
6. Ante un fallo: parar el proyecto paralelo y conservar la instancia viva; no hay nada que revertir.
7. Con los catorce puntos en verde, parar la instancia vieja y arrancar la nueva con los volúmenes definitivos.
8. Limpiar el volumen: `$DSH_HOME/profiles` y `$DSH_HOME/skills` se retiran después de un backup y con la lista ya validada.
9. Rehacer el backup, comprobar `restore.sh` y crear una sesión real que sobreviva a `--force-recreate`.
10. Archivar el repositorio anterior y actualizar las rutas del cron y del traspaso.

Los catorce puntos de paridad son: build desde clon limpio; contenedor sano; GUI en escritorio y teléfono con los tres temas; sesión nueva respondiendo por Ollama; `bash` bajo Landlock y el shell panel; `read_document` con PDF, DOCX y XLSX y `read_image` con PNG y rechazo de GIF; `web_search` por SearXNG y `web_fetch` con guard; visores de Markdown y HTML, chat-files, mascota y descargas; las tres skills; los MCP de Neon y graphify; push y PR desde el contenedor; persistencia tras recrear; backup y restore; plano privilegiado por loopback con `403` público.

## Validación ejecutada

Se completa durante la implementación, fase por fase. Registra fecha, entorno, commit, comandos, resultados y evidencia. Marca como pendiente todo lo no ejecutado.

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Fase 0 — tres commits locales empujados | Ejecutada el 2026-12-04 | `git rev-list --left-right --count origin/main...main` = `0 0`; `origin/main` y `main` en `a5ae147ce1` |
| Fase 0 — `informes/` y `pruebas-imagenes/` borrados | Ejecutada el 2026-12-04 | `git status --porcelain -uall` sin entradas; ningún archivo del repositorio los referenciaba |
| Fase 0 — hook `pre-push` (typecheck) en verde | Ejecutada el 2026-12-04 | `✓ typecheck (41.17 seconds)` y `(27.41 seconds)` en los dos pushes |
| Fase 0 — nombre del repositorio destino disponible | Ejecutada el 2026-12-04 | `gh repo view MarceloMedel/mdl-harness` responde que no existe; el único repositorio coincidente es `deepseek-harness` (público) |
| Fase 0 — estado del despliegue vivo registrado | No ejecutada | El entorno de desarrollo no tiene `docker` ni `ssh`: los valores declarados se leen del compose, y los reales se capturan en el VPS con las órdenes del paso 1 del runbook |
| Fase 0 — backup más reciente verificado | No ejecutada | Depende de la anterior; se verifica con `ls -l /srv/backups/mdl-harness` y la lectura del `.manifest` |

## Resultado y pendientes

- Resultado: Fase 0 completada en lo que el entorno de desarrollo permite. El árbol queda limpio, `main` y `origin/main` coinciden en `a5ae147ce1`, y el nombre del repositorio destino está libre. Dos comprobaciones de la fase —la inspección del despliegue vivo y la verificación del backup— requieren el VPS y quedan pendientes: se ejecutan al empezar la Fase 6, que es cuando el runbook las necesita.
- Pendientes o excepciones aceptadas: el entorno de desarrollo no alcanza el VPS; no hay `docker` ni `ssh`. La captura del estado real del despliegue se hace allí, antes de etiquetar la imagen, de modo que ningún paso del runbook dependa de un valor inventado aquí.
- Decisión de salida: la Fase 1 puede iniciar. El repositorio destino será `MarceloMedel/mdl-harness`, privado.
