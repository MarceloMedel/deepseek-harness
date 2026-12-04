# Agent Note: An image the endpoint refuses is refused before it enters history

Status: implemented

## Problem

A 400 from the model endpoint on an image killed a session permanently, and every layer reported success until then.

The deployment routes `deepseek-v4.1-flash:cloud` through Ollama's OpenAI-compatible endpoint. That endpoint accepts `image/png`, `image/jpeg`, and `image/webp`, and rejects `image/gif` with `400 invalid image input` — for all three configured models, and for the same bytes the acceptance test passed a moment earlier under another declared type. `read_image` committed a `.gif` happily because `dsh-attachment-local` fixed `mediaTypes` in code to every format sharp can decode, and the tool's only format check read that constant. The GIF entered the session log as a durable image block, the next request carried it, and the endpoint refused. Because the block is durable history, the refusal was not an event in one turn but a property of the session: every later request re-sent the same GIF and failed the same way in under 300 ms, with `usage: 0/0` and no retry. In the observed session the turn died at `INVALID_REQUEST` after the model had already described the PNG and JPEG correctly, and the session became unusable for the rest of its life.

The same hole existed on the composer path. The browser blocked excluded formats client-side from the projected `imageLimits.mediaTypes`, but the server-side gate — `durablePromptContent` → `ctx.attachments.validateImage` — never consulted `mediaTypes` at all, so any client that skipped the browser check poisoned a session the same way.

## Decision

`mediaTypes` is a declared admission policy on the attachment backend, and admission enforces it.

`dsh-attachment-local` takes `mediaTypes` from `Config` instead of a module constant, defaulting to every format its byte detector understands so an unconfigured installation behaves exactly as before. `inspectMetadata` checks the declared type against the policy before decoding, and both `validateImage` and `saveImage` pass through it, so the single decision point covers composer uploads and `read_image` alike — a facade or a per-caller check would not. A refused format fails with `IMAGE_TYPE_NOT_ACCEPTED` and no staging file, no bucket, and no bytes read.

The two model-facing surfaces follow the configured list rather than restating the decodable set. `read_image` builds its description from the mounted store's `mediaTypes`, so it never advertises a format its own gate would refuse (the text is byte-identical to the previous constant when all four are configured), and both of its refusals name the accepted formats plus the conversion. The composer's rejection copy interpolates the projected list, and `IMAGE_TYPE_NOT_ACCEPTED` maps to it.

Admission policy governs admission only. `readImage` re-derives metadata from the stored bytes and never consults `mediaTypes`, so narrowing the policy leaves already-committed history readable — the alternative, refusing to resolve a reference the log already holds, would brick a session from the read side too.

## Alternatives considered

**Declare the accepted formats per model, mirroring `input`.** Closest fit for a capability declaration, and the handoff that started this work already treats `settings.yaml` per-model `input` as the lever. Rejected on measurement: all three configured models refuse GIF by the same endpoint, so the limit belongs to the endpoint, not the model. A per-model field would let one deployment declare three identical lists and invite the same bug back the day they diverge without evidence.

**Detect the endpoint's formats by probing it at startup.** Would remove the declaration entirely. Rejected for the reason `input` is already a declaration: nothing interrogates the gateway about modalities, a probe costs a real request with a synthetic image, and a probe that guesses wrong fails exactly the way this bug did.

**Gate inside the adapter, refusing media types the transport cannot carry.** Would cover every consumer at one point. Rejected because the adapter cannot know: the transport is `openai-completions`, whose own spec admits GIF, and it was this particular endpoint that refused it. The adapter would have to be told the formats anyway — and the refusal has to happen before the durable write, which is upstream of the adapter.

**Strip or repair a history that is already poisoned.** Would have recovered the affected session automatically. Rejected for this change: dropping a model-visible image from durable history silently changes what the model was shown, and no current owner exists for deciding which content to discard from a log. Recovery for the one affected session is a data operation, recorded in `mdl/specs/037-formatos-imagen-por-despliegue.md` as out of scope.

**Expose the policy through a user-settings namespace so it hot-reloads.** Matches how `llm-pi-ai` is configured and would avoid a restart. Rejected after implementing it: `installSettingsSection` uses `ctx.inject`, which makes a service class's startup asynchronous, and the invariant harness then mounts its fixture store under the same root and fails with a duplicate `attachments` provider. Making the store's startup depend on the settings fiber is a larger change than this fix, so the policy rides the composition layer — the profile's patch layer, which is volume-resident and needs no image rebuild.

## Consequences

- A format the endpoint refuses can no longer enter durable history from either intake, which is what makes the session survivable rather than merely better diagnosed.
- The default is unchanged, so no existing deployment reconfigures anything and the assembled tool schema is byte-identical — the read-image snapshots pass untouched.
- Withdrawing a format is a composition change: it needs the profile row's `config.mediaTypes` and a restart, not a settings edit. The README documents the row.
- A deployment that narrows `mediaTypes` below its endpoint's real reach silently loses that format, and a deployment that leaves it wider keeps the poisoning bug. This remains a declaration the operator owns, exactly like `input`.
- Poisoned sessions are not self-healing. An image already committed under the old policy keeps failing every request until the image leaves the log, so recovery stays a deliberate data operation.
- Coverage: `attachment-local/tests/store.spec.ts` pins the refusal (both entry points, no object written) and the read-back of a format withdrawn later; `attachment-local/tests/index.spec.ts` pins the configured list, its defensive copy, and rejection of an empty or unknown set; `tool-fs/tests/read-image.spec.ts` pins the advertised list and the refusal text under a narrowed store; `apiproxy/tests/api-proxy-models.spec.ts` pins the `IMAGE_TYPE_NOT_ACCEPTED` reason reaching the browser without a durable save; `ui-conversation/tests/image-labels.client.spec.tsx` pins the interpolated copy.
