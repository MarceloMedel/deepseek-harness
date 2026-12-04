# @deepseek-ai/dsh-attachment-local

The private local implementation of [`@deepseek-ai/dsh-attachment`](../attachment). Objects land at `<DSH_HOME>/attachments/v1/objects/<sha256-prefix>/<sha256>` and are addressed by an opaque `sha256:` id. Each process proves a home durable once by syncing every ancestor entry to the filesystem root, so a directory another process created but has not yet synced is never mistaken for a safe boundary. Writes then use a private staging directory, owner-only files, a synced temporary file, an atomic exclusive hard-link publish, and directory syncs on the publication path (POSIX; Windows relies on filesystem metadata journaling) so the reported reference survives a crash. Write admission and reads fully decode the raster before accepting its format and dimensions; reads also re-check the digest and logged metadata. Byte and pixel limits are write-time admission policy, so a later policy reduction does not make already-admitted history unreadable.

`DSH_HOME` resolves through the shared path policy: explicit config, `$DSH_HOME`, then `~/.dsh`. Session logs contain only the reference and verified metadata, never this host path. `readImage` forwards optional cancellation into the filesystem read, observes it around verification, and preserves it instead of wrapping it as `ATTACHMENT_READ_FAILED`.

## Configuration

| Field | Default | Meaning |
|---|---|---|
| `dshHome` | `$DSH_HOME`, then `~/.dsh` | Root above the versioned attachment tree. |
| `maxImageBytes` | 5 MiB | Encoded byte limit for one image. |
| `maxImagesPerMessage` | 20 | Image count limit for one submitted prompt. |
| `maxMessageImageBytes` | 100 MiB | Aggregate encoded byte limit for one submitted prompt. |
| `maxImagePixels` | 40 000 000 | Decoded pixel limit for one image. |
| `mediaTypes` | every decodable format | Media types admission accepts, enforced by `validateImage` and `saveImage`. |

`mediaTypes` exists because this backend's reach and the configured model endpoint's reach are different facts. The backend can decode PNG, JPEG, WebP, and GIF; an endpoint may refuse some of them — an OpenAI-compatible endpoint can reject `image/gif` with a `400 invalid image input` while accepting the same bytes as `image/png`. An image the endpoint refuses must be refused here, because a committed image enters durable session history and every later request in that session would fail. Declare the formats the endpoint really carries:

```yaml
- id: attachment-local
  name: '@deepseek-ai/dsh-attachment-local'
  config:
    mediaTypes: [image/png, image/jpeg, image/webp]
```

Admission refuses an excluded format with `IMAGE_TYPE_NOT_ACCEPTED` before reading pixels or opening a staging file. The policy governs admission only: narrowing it never makes an already-committed object unreadable, since history references bytes this process must still resolve.

## Model Experience

Indirectly, through durable replay of historical user images and structured model image output after restart and fork.

#### KV Cache effect

None beyond the image block owned by the requesting adapter.

## Known Limitations and Deferred Work

- Objects are retained indefinitely; reference-aware garbage collection is deferred.
- The local backend assumes the host and provider adapter share this filesystem service.
- Animated GIF metadata is validated from the logical screen; frame-level decoding policy is provider-owned.
