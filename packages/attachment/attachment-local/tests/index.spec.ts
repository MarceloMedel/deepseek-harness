import { Context } from '@deepseek-ai/cordis'
import { existsSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { ImageMediaType } from '@deepseek-ai/dsh-attachment'
import LocalAttachmentStore, {
  SUPPORTED_IMAGE_MEDIA_TYPES,
  DEFAULT_MAX_IMAGE_BYTES,
  DEFAULT_MAX_IMAGE_PIXELS,
  DEFAULT_MAX_IMAGES_PER_MESSAGE,
  DEFAULT_MAX_MESSAGE_IMAGE_BYTES,
} from '../src/index.ts'

describe('local attachment service', () => {
  it('resolves every omitted admission limit explicitly', () => {
    const service = new LocalAttachmentStore(new Context(), {})
    expect(DEFAULT_MAX_IMAGE_BYTES).toBe(5 * 1024 * 1024)
    expect(service.imageLimits).toEqual({
      maxImageBytes: DEFAULT_MAX_IMAGE_BYTES,
      maxImagesPerMessage: DEFAULT_MAX_IMAGES_PER_MESSAGE,
      maxMessageImageBytes: DEFAULT_MAX_MESSAGE_IMAGE_BYTES,
      maxImagePixels: DEFAULT_MAX_IMAGE_PIXELS,
      mediaTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'],
    })
  })

  it('saves and reads through the service boundary', async () => {
    const dshHome = await mkdtemp(join(tmpdir(), 'dsh-attachment-service-'))
    try {
      const service = new LocalAttachmentStore(new Context(), { dshHome })
      const data = Uint8Array.from(Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64',
      ))
      const ref = await service.saveImage({ data, mediaType: 'image/png' })
      await expect(service.readImage(ref)).resolves.toEqual({ ref, data })
    } finally {
      await rm(dshHome, { recursive: true, force: true })
    }
  })

  it('validates without persisting: a rejected image leaves no storage root behind', async () => {
    const dshHome = await mkdtemp(join(tmpdir(), 'dsh-attachment-validate-'))
    try {
      const service = new LocalAttachmentStore(new Context(), { dshHome })
      await expect(service.validateImage({ data: Uint8Array.of(1, 2, 3), mediaType: 'image/png' }))
        .rejects.toThrow(/Unsupported or malformed image data/)
      const valid = Uint8Array.from(Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64',
      ))
      const limited = new LocalAttachmentStore(new Context(), { dshHome, maxImageBytes: 1 })
      await expect(limited.validateImage({ data: valid, mediaType: 'image/png' }))
        .rejects.toMatchObject({ code: 'IMAGE_TOO_LARGE' })
      await expect(service.validateImage({ data: valid, mediaType: 'image/png' })).resolves.toBeUndefined()
      expect(existsSync(service.root)).toBe(false)
    } finally {
      await rm(dshHome, { recursive: true, force: true })
    }
  })

  it('takes the accepted formats from configuration and copies them defensively', () => {
    const declared: ImageMediaType[] = ['image/png', 'image/webp']
    const service = new LocalAttachmentStore(new Context(), { mediaTypes: declared })
    expect(service.imageLimits.mediaTypes).toEqual(['image/png', 'image/webp'])
    // The limits are frozen, so a later edit of the caller's array cannot widen
    // the policy behind the admission gate's back.
    declared.push('image/gif')
    expect(service.imageLimits.mediaTypes).toEqual(['image/png', 'image/webp'])
    expect(Object.isFrozen(service.imageLimits.mediaTypes)).toBe(true)
  })

  it('rejects a configuration that admits no format or names an unknown one', () => {
    expect(() => LocalAttachmentStore.Config({ dshHome: '/tmp/x', mediaTypes: [] })).toThrow()
    // The schema is the boundary that must refuse a format this backend cannot
    // decode, which is exactly a value the type system already forbids.
    expect(() => LocalAttachmentStore.Config({ dshHome: '/tmp/x', mediaTypes: ['image/avif' as ImageMediaType] })).toThrow()
    // The default stays every format the byte detector understands.
    expect(LocalAttachmentStore.Config({ dshHome: '/tmp/x' }).mediaTypes)
      .toEqual([...SUPPORTED_IMAGE_MEDIA_TYPES])
  })
})
