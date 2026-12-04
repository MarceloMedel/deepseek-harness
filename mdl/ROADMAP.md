# MDL-HARNESS — roadmap

Este documento define orden, dependencias y estado. Las reglas permanentes y el proceso pertenecen a [PRODUCT_SPEC.md](PRODUCT_SPEC.md); el alcance y la evidencia de cada cambio pertenecen a su especificación en [specs/](specs/).

## Secuencia

| Fase | Objetivo | Especificación | Estado |
|---|---|---|---|
| Transversal | Habilitar el flujo Spec-Driven Development | [SPEC-000](specs/000-development-workflow.md) + [plantilla](specs/TEMPLATE.md) | Validada |
| 1 | Fork y base reproducible | [SPEC-001](specs/001-base.md) | Validada |
| 2 | Nombre, colores e icono | [SPEC-002](specs/002-branding.md) | Validada |
| 3 | Ejecución local integrada | [SPEC-003](specs/003-local-runtime.md) | Validada |
| 4 | Imagen y ejecución Docker | [SPEC-004](specs/004-docker.md) | Validada |
| 5 | Configuración, persistencia y seguridad | [SPEC-005](specs/005-config-persistence-security.md) | Validada |
| 6 | Candidato reproducible en VPS | [SPEC-006](specs/006-reproducible-candidate.md) | Validada |
| 7 | Proyectos del host como workspace | [SPEC-007](specs/007-host-projects-workspace.md) | Validada |
| 8 | Credencial git para pipay-sii | [SPEC-008](specs/008-git-deploy-key.md) | Validada (credencial retirada en la Fase 11) |
| 9 | Shell móvil para el teléfono | [SPEC-009](specs/009-mobile-shell.md) | Validada |
| 10 | Credencial de GitHub para push y PR | [SPEC-010](specs/010-github-pr-credential.md) | Validada |
| 11 | Identidad git genérica por token HTTPS | [SPEC-011](specs/011-git-config-file.md) | Validada |
| 12 | Operar el agente desde el teléfono | [SPEC-012](specs/012-mobile-agent-surfaces.md) | En implementación |
| 14 | Instalar la interfaz en la pantalla de inicio del iPhone | [SPEC-014](specs/014-instalacion-ios.md) | En implementación |
| 15 | Conversación compacta con detalle a demanda | [SPEC-015](specs/015-conversacion-compacta.md) | Validada |
| 16 | Densidad de la conversación elegible | [SPEC-016](specs/016-densidad-conversacion.md) | Validada |
| 17 | Optimización de la imagen Docker | [SPEC-017](specs/017-optimizacion-imagen.md) | En implementación |
| 18 | Payload del cliente web y móvil | [SPEC-018](specs/018-payload-cliente.md) | En implementación |
| 19 | Idiomas: inglés y español, sin chino | [SPEC-019](specs/019-idiomas-en-es.md) | En implementación |
| 20 | Diferir el chunk `vendor` del primer render | [SPEC-020](specs/020-diferir-chunk-vendor.md) | Aprobada |
| 21 | Bundles de plugin: lo que se descarga antes de usarlo | [SPEC-021](specs/021-bundles-de-plugin.md) | En implementación |
| 22 | Visor de Markdown dentro de la GUI | [SPEC-022](specs/022-visor-markdown.md) | En implementación |
| 23 | Visor de HTML generado dentro de la GUI | [SPEC-023](specs/023-visor-html.md) | Validada |
| 24 | Plano privilegiado autenticado desde el hostname público | [SPEC-024](specs/024-plano-privilegiado-autenticado.md) | Validada |
| 25 | Archivos adjuntos en la conversación | [SPEC-025](specs/025-archivos-adjuntos-conversacion.md) | En implementación |
| 26 | Herramientas externas reproducibles: búsqueda multi-proveedor y MCP de Neon | [SPEC-026](specs/026-herramientas-externas-reproducibles.md) | Validada |
| 27 | Índice de código consultable por el agente (graphify) | [SPEC-027](specs/027-indice-de-codigo-graphify.md) | Validada |
| 28 | SearXNG como motor de búsqueda del despliegue | [SPEC-028](specs/028-searxng-como-motor-de-busqueda.md) | Validada |
| 29 | Búsqueda web propia: cadena lite sin bundle de terceros | [SPEC-029](specs/029-busqueda-web-lite.md) | Validada |
| 30 | Diagramas generados por el agente con archify | [SPEC-030](specs/030-archify-diagramas.md) | Validada |
| 31 | Stack de desarrollo: `web_fetch` con guard, compuertas de seguridad y búsqueda estructural | [SPEC-031](specs/031-stack-herramientas-desarrollo.md) | Validada |
| 32 | Navegador headless para el gate visual | [SPEC-032](specs/032-navegador-headless.md) | Validada |
| 33 | GIF de PR sin ffmpeg: encoder Pillow en la skill | [SPEC-033](specs/033-gif-sin-ffmpeg.md) | Validada |
| 34 | LSP como herramienta: medido y no montado | [SPEC-034](specs/034-lsp-medido-no-montado.md) | Rechazada |
| 35 | Shell del workspace en la GUI | [SPEC-035](specs/035-shell-workspace-gui.md) | Validada |
| 36 | Descarga de los artefactos generados | [SPEC-036](specs/036-descarga-artefactos.md) | Validada |
| 37 | Formatos de imagen que el despliegue declara | [SPEC-037](specs/037-formatos-imagen-por-despliegue.md) | En implementación |
| 38 | Port a un repositorio propio con la versión simplificada en uso | [SPEC-038](specs/038-port-a-repo-propio.md) | En implementación |

## Dependencias

- La Fase 1 ya validó la base de compilación.
- La habilitación del flujo debe validar sus documentos y reglas antes de iniciar la Fase 2.
- La Fase 2 requiere aprobar `SPEC-002` antes de modificar código y termina con validación técnica y aprobación visual.
- La Fase 3 requiere una Fase 2 validada y termina con GUI, sesiones y agente operativos desde el fork.
- La Fase 4 parte del commit validado en Fase 3 y termina con el producto completo ejecutándose en Docker.
- La Fase 5 exige persistencia, separación de secretos y sandbox validado.
- La Fase 6 reproduce el candidato desde un clon limpio en el VPS.
- La Fase 9 parte del commit validado de la Fase 8 y termina con la interfaz usable desde un teléfono de 390 px de ancho.
- La Fase 12 completa la interfaz móvil de la Fase 9 con el detalle de una llamada y las tarjetas de aprobación y pregunta.
- La Fase 13 queda reservada para ajustes a pantalla completa y el bloque contenedor que rompe los paneles fijos en móvil.
- La Fase 14 parte de la Fase 9 validada y agrega metadatos de instalación sin tocar la composición; se valida en el teléfono sobre el hostname público.
- La Fase 10 parte del commit validado de la Fase 9 y termina con el agente capaz de empujar una rama y abrir un PR sin que la credencial entre en la imagen, el repositorio o la sesión.
- La Fase 15 no depende de una fase anterior: cambia solo la presentación de la conversación y conserva el detalle en las superficies que ya existen.
- La Fase 16 parte de la Fase 15: convierte su comportamiento único en una preferencia de tres niveles sobre la misma presentación.
- Las fases 17, 18 y 19 son independientes entre sí y se validan por separado: 17 reduce la imagen, 18 el payload del navegador y 19 los idiomas publicados.
- Las fases 20 y 21 nacen de los dos objetivos que la fase 18 no cumplió y se validan por separado: 20 saca el chunk `vendor` de la ruta crítica del primer render, y 21 reduce los bundles de plugin que el arranque descarga.
- La Fase 22 no depende de una fase anterior: agrega una superficie nueva por el mismo mecanismo que `dsh-html-preview` y se valida sobre el contenedor reiniciado.
- La Fase 23 parte de la Fase 22 validada: reemplaza la copia no versionada del visor de HTML por un bundle del repositorio con fila en el perfil `web`, retira el preset `html-preview` y se valida sobre el contenedor reiniciado.
- La Fase 24 relaja la restricción que `SPEC-005` dejó explícitamente fuera de alcance, y solo puede hacerlo con una especificación propia y validación de seguridad (`MDL-SEC-02`): el plano privilegiado se habilita en el hostname público únicamente con una aserción de Cloudflare Access verificada dentro del proceso. No depende de otra fase y no cambia el comportamiento por defecto.
- La Fase 25 no depende de una fase anterior y no modifica paquetes de upstream: agrega el botón, el arrastre y el extractor por el mecanismo de `SPEC-022` y `SPEC-023`, y se valida sobre el contenedor reiniciado.
- La Fase 30 no depende de una fase anterior y no toca la composición ni el catálogo de herramientas: instala una herramienta en la imagen y publica una skill en el volumen, y se valida sobre la imagen reconstruida.
- La Fase 31 parte de la Fase 29 (comparte el seam `web`) y no toca los presets: la herramienta de fetch se enciende en la capa global del registro y los binarios de seguridad entran a la imagen, así que se valida sobre la imagen reconstruida y el despliegue reiniciado.
- La Fase 32 parte de la Fase 30 (completa su `ARC-05`) y se valida con el tamaño medido antes de aceptarlo: por encima de 500 MB la fase se replantea. `ffmpeg` queda fuera de alcance con su costo medido, así que la skill de GIFs sigue bloqueada.
- La Fase 33 parte de la Fase 32 (el navegador es la otra mitad de la captura) y se valida midiendo el artefacto: tamaño, línea de tiempo y fidelidad del color de acento contra la referencia de ffmpeg.
- La Fase 34 cierra la Tanda 3 y no depende de ninguna anterior: se rechazó tras medir que el proveedor actual limita las referencias al archivo consultado. Reabrirla exige un proveedor que mantenga el proyecto cargado y selección de proyecto por cara.
- La Fase 35 no depende de ninguna anterior: reutiliza el ejecutor bash y la política de sandbox que ya están en producción, y nace de un prototipo dinámico ya validado en la GUI. Se valida sobre el perfil de preview, sin sustituir la instancia viva.
- La Fase 36 parte de las Fases 22 y 23 (extiende los dos visores que esas fases dejaron) y no añade rutas ni filas de composición: se valida con los `check.mjs` de los dos bundles y la descarga real en el teléfono.
- La Fase 37 no depende de ninguna anterior y nace de una sesión perdida: cierra la asimetría entre los formatos que el almacén sabe decodificar y los que el endpoint acepta, con una declaración en la capa de parche del perfil y una compuerta en la admisión. Se valida con los tests de los cuatro paquetes y la imagen reconstruida.
- La Fase 38 no depende de ninguna anterior y cierra la línea del fork: mueve el producto a un repositorio propio con la base de upstream congelada, el perfil `web` como único arranque y los siete plugins como miembros del workspace. Se valida con el build desde un clon limpio y con el despliegue de `dsh.devmedel.com` corriendo desde el repositorio nuevo, validado antes del corte sobre una copia de los volúmenes.

## Próxima acción

Las fases 1 a 11 están validadas y el fork se reproduce desde un clon limpio de `main` sin afectar la instancia viva. Las fases 15 y 16 se validaron sobre el despliegue HTTPS y llegaron a `main` por el PR #5. La Fase 9 se validó en un teléfono sobre la imagen reconstruida desde la rama `feat/mobile-shell`, y las fases 9, 10 y 11 llegaron a `main` por los PR #1, #2 y #3 del fork, con el agente empujando y abriendo el PR desde el contenedor. Queda por decidir si la interfaz móvil continúa con detalles, ajustes y aprobaciones como hoja a pantalla completa, y si se crea un tag local de release.

La Fase 22 está desplegada y en uso: el lector abre los documentos del workspace desde el escritorio y el teléfono, y las tres correcciones del uso real llegaron a `main` por los PR #10 y #11. Quedan sin ejercitar el salto desde el índice, la memoria de lectura, la tarjeta de `md_preview` en una conversación real y la observación tras recrear el contenedor.

La Fase 23 está validada: el visor de HTML vive en el repositorio y en el volumen, el usuario lo confirmó tras reiniciar el contenedor en escritorio y en el teléfono, y el uso real cerró los tres defectos de la pantalla completa (sin salida, marco sin pintar y documento cortado por desplazamiento anidado). Queda como observación una llamada real del agente a `html_preview`.

La Fase 24 está validada: el plano privilegiado de configuración responde en `dsh.devmedel.com` con la aserción de Cloudflare Access verificada dentro del proceso, la página Modelos carga y guarda desde el teléfono y el escritorio, el modelo agregado sobrevive a la recarga y a la recreación del contenedor, y sin `DSH_ACCESS_AUD` el despliegue queda exactamente como antes. Fuera de la fase queda descargar `glm-5.3-flash:cloud` en el host antes de seleccionarlo.

La Fase 25 está desplegada y validada dentro de un proceso real —la imagen publica el paquete en cada arranque y `read_document` responde en las sesiones—: `mdl/plugins/chat-files` aporta el botón de clip, el arrastre sobre la página, el depósito de los archivos en `.dsh-uploads/` del workspace con su referencia en el borrador, los extractores de PDF, DOCX y XLSX, y deja las imágenes en el carril existente. `check.mjs` pasa sus 58 comprobaciones, `--dump-config` compone la fila y una instancia aislada en el puerto 3099 sirvió el bundle y aceptó una carga real; un agente headless leyó un PDF depositado con `read_document`. Queda ejercitar la GUI en escritorio y teléfono. Para que las imágenes lleguen al modelo hay que declarar `input: [text, image]`, que es lo que la [SPEC-037](specs/037-formatos-imagen-por-despliegue.md) terminó haciendo en los tres modelos del despliegue: sin la declaración, la ruta `ollama` resuelve a `[text]` y toda imagen se rechaza antes de salir.

La Fase 26 está validada: las herramientas externas se reproducen desde la imagen. La búsqueda multi-proveedor y el MCP de Neon se publican con el `entrypoint`, la clave de Neon entra por un montaje de sólo lectura que el overlay lee al activar la fila —nunca un valor de entorno, nunca en el volumen—, y el rol `mdl_reader` limita la escritura en la base. El catálogo pasó de 35 a 86 herramientas. Queda fuera de la fase el modo de escritura de Neon y sustituir el motor de búsqueda, que hicieron las fases 28 y 29.

La Fase 27 está validada: el índice de código de `graphify` viaja en la imagen (`graphifyy[mcp]`, con el extra obligatorio), el `entrypoint` aplica su overlay cuando el binario existe y el grafo por defecto es una ruta inexistente a propósito, de modo que una consulta sin `project_path` falla en voz alta en lugar de responder por otro proyecto. El catálogo llegó a 97 herramientas y el grafo de `pipay-sii` declara su propia antigüedad contra el `HEAD` del repositorio.

La Fase 28 está validada: SearXNG corre como servicio propio del compose, sin puertos publicados, con `formats: [html, json]` y una lista de motores medida. `google cse` es el que sostiene la cobertura general —160 de 160 resultados en la prueba— y `bing` quedó fuera al devolver resultados ajenos a la consulta. Su respaldo por el que respondía la fase fue retirado con el bundle en la Fase 29.

La Fase 29 está validada: `web_search` lo sirve un proveedor del repositorio con la cadena fija SearXNG → Tavily → Bing → Brave, sin bundle de terceros. El eslabón que falla se omite 30 s, el error nombra a cada eslabón con su motivo y el eslabón raspado exige que la fuente mencione la consulta. Degradación probada con el motor inalcanzable: 2 573 ms en el primer intento y 37 ms en el segundo, con Tavily respondiendo en ambos.

La Fase 30 está validada sobre la imagen reconstruida el 2026-11-12: `archify` viaja fijado por etiqueta y commit en `/opt/mdl/archify`, su lanzador responde en `PATH`, `doctor` pasa sus 33 comprobaciones dentro del contenedor, el `entrypoint` republica la skill en `$DSH_HOME/skills` y el visor de la GUI abre el artefacto. El gate visual queda opt-in por `ARCHIFY_CHROME`: sin navegador, `browser-check` se omite y la revisión visual se declara pendiente.

La Fase 31 está validada: los tres binarios viajan en la imagen (gitleaks 8.30.1, osv-scanner 2.7.1, ast-grep 0.51.2, unos 136 MB), el `entrypoint` publica las skills `ast-grep` y `security-scan`, la fila de `web_fetch` compone sobre `tool-web` con `fetch: true` sin perder `searchProvider: lite`, y el guard se ejerció sobre el módulo instalado dentro del contenedor con sus 37 comprobaciones y sus cuatro rechazos en vivo. Una sesión nueva de la GUI pidió `web_fetch` sobre una página pública y recibió `200`, que es la comprobación de que la herramienta llega al modelo.

La Fase 32 está validada: el gate visual de `archify` corre bajo el sandbox del agente y devuelve los cuatro gates en `pass` contra el envoltorio que la imagen instala. Exigió descubrir dos límites medidos —Landlock deja `/dev/shm` sin escritura y `$HOME` no es escribible, así que Chrome abortaba con `SIGTRAP`— y resolverlos con un envoltorio en `ARCHIFY_CHROME` que además baja el core a cero, porque un crash había dejado dos de 19 MB en el workspace. La medición corrigió dos veces la estimación de la propuesta: `apt` costaba +858 MB y quedó descartado, y las bibliotecas reales son +308 MB, no +40 MB de una lista curada. El navegador queda en 310 MB y el delta medido de las dos últimas fases en +633 MB de imagen. `ffmpeg` quedó fuera con su costo medido, así que la skill de GIFs sigue bloqueada por él, y la Tanda 3 (LSP como herramienta) sigue fuera de fase.

La Fase 33 está validada: `record-browser-gif` corre de punta a punta dentro del contenedor sin ningún binario de medios. La comparación medida decidió el encoder y también corrigió la primera estimación: `ffmpeg` costaba +451 MB por `apt` y 552 MB extraídos, `python3-pil` cuesta +6,1 MB, y el primer intento con Pillow empeoraba el color de marca (`#d40000` → `#704e50`) mientras el error medio global decía que era mejor — lo arregló reservar los colores saturados antes de cubrir la paleta y quitar el dithering, que además deja el archivo en un tercio del de ffmpeg. El circuito completo desde la imagen reconstruida produjo un GIF de 70 KB con tres estados y el acento a distancia 27.

La Fase 34 cierra la Tanda 3 con un no medido. El costo de montar la familia LSP es despreciable —`initialize` en 132–152 ms, consultas calientes de 8 a 112 ms y 67 MB de memoria sobre 2 591 archivos—, pero el proveedor abre y cierra un documento por consulta, y tsserver busca referencias sólo entre documentos cargados: `ToolDefinition`, que aparece 121 veces en 36 archivos, devuelve 16 referencias en un archivo con el archivo consultado abierto, 25 en cuatro con el paquete abierto, y vuelve a 16 al cerrarlos. La definición cruzada aterriza en `lib/types/*.d.ts` y la implementación de una costura devuelve la interfaz, no el proveedor. Montarla habría empeorado el trabajo con un costo casi nulo, que es exactamente el error que la medición existía para evitar. Reabrirla exige un proveedor que mantenga el proyecto cargado y selección de proyecto por cara, con la matriz de validación ya escrita.

La Fase 35 está validada: la GUI ejecuta comandos en el workspace de la sesión desde un cajón propio, sin otra aplicación. Cada comando es una ejecución en primer plano por `ctx.shell` con la política de sandbox de la sesión, un comando a la vez por sesión y `cd` moviendo el directorio del siguiente; el despliegue lo sirve como bundle del perfil (`/plugins/dsh-shell-panel/client.js` responde `200`, `/shell-panel/none/info` devuelve la política y la raíz, y un comando real corre con `exit 0`) y el usuario lo validó en el teléfono y en los tres temas. Un límite medido y aceptado: una página ya cargada no adopta un plugin añadido después al manifiesto, porque el manifiesto se inyecta en el HTML de arranque y el HMR solo refresca módulos presentes; la superficie aparece al recargar. Quedaron fuera, en la misma decisión, las sesiones PTY persistentes y los programas interactivos.

La Fase 36 está validada: el HTML y el Markdown generados se guardan en el dispositivo desde el mismo visor que los muestra. La descarga es una cabecera `Content-Disposition` sobre la ruta cruda que ya existía, así que hereda su cercado y su tipo, y entrega el documento entero aunque supere el límite de lectura del visor; el nombre viaja en `filename*` para los acentos y solo la base resuelta llega a la cabecera. El defecto que la primera entrega introdujo en el teléfono —navegar al archivo reemplazaba la app instalada y no había forma de volver— se corrigió dentro de la fase: en una ventana instalada no se ofrece `Abrir ↗` y la descarga va a la hoja de compartir, que vuelve a la app. Los `check.mjs` de los dos bundles cubren ambas formas, incluida la hoja cancelada.

La Fase 37 está en implementación: la sesión `session-e45fe0f7` quedó inutilizable el 2026-12-02 al leer un GIF, porque `/v1` de Ollama rechaza `image/gif` con `400 invalid image input` en los tres modelos configurados y el bloque rechazado entró al historial durable. El almacén de adjuntos pasa a declarar `mediaTypes` en su `Config`, la admisión lo aplica antes de leer bytes y las dos superficies model-facing —la descripción de `read_image` y el texto de rechazo del compositor— nombran el conjunto configurado. La declaración vive en la capa de parche del perfil y compone (`--dump-config` la muestra en la fila); falta reconstruir la imagen para ejercitarla en la GUI y reemplazar el log de la sesión afectada, que se preparó reparado en `tmp/session-repair/` con el bloque del GIF sustituido por el rechazo y todo lo demás intacto.

## Decisiones del despliegue VPS

Resueltas en `SPEC-005`: proveedor Ollama local (`deepseek-v4.1-flash:cloud`), acceso por Cloudflare Tunnel con Access email OTP en `dsh.devmedel.com`, volúmenes Docker con backup diario externo, UID 1000 y límites de 4 CPU, 4 GiB y 512 procesos.
