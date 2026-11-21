import { useId, useRef, useState } from 'react'
import { photoUrl, uploadPhoto } from '../../api/api'
import { ActionSheet, useDisclosure, useNotify } from '../../components/overlays'
import { Button, RadioOption } from '../../components/ui'
import { EnchantedFrame, MagicMirror } from '../../icons'
import styles from './grn.module.css'

export type PhotoKind = 'receipts' | 'items'

const kindLabel: Record<PhotoKind, string> = { receipts: 'Receipts', items: 'Wares' }

/** Downscale to keep the demo storage small: longest side 1024 px, JPEG. */
async function compress(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser cannot resize photos')
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.72)
}

export function PhotoSection({
  receipts,
  items,
  onChange,
}: {
  receipts: string[]
  items: string[]
  onChange: (kind: PhotoKind, ids: string[]) => void
}) {
  const radioName = useId()
  const [kind, setKind] = useState<PhotoKind>('receipts')
  const [removing, setRemoving] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const addMenu = useDisclosure()
  const cameraInput = useRef<HTMLInputElement>(null)
  const galleryInput = useRef<HTMLInputElement>(null)
  const notify = useNotify()
  const current = kind === 'receipts' ? receipts : items

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    const added: string[] = []
    for (const file of Array.from(files)) {
      try {
        if (!file.type.startsWith('image/')) throw new Error('Not an image')
        added.push(await uploadPhoto(await compress(file)))
      } catch {
        notify(`It wasn't possible to load ${file.name}. Please choose another image.`, 'error')
      }
    }
    setBusy(false)
    if (added.length) onChange(kind, [...current, ...added])
  }

  return (
    <section className={styles.photos} aria-label="Photos">
      <div className={styles.segmentedRow} role="radiogroup" aria-label="Photo type">
        {(['receipts', 'items'] as const).map((value) => (
          <RadioOption
            key={value}
            name={radioName}
            checked={kind === value}
            onChange={() => setKind(value)}
          >
            {kindLabel[value]} ({(value === 'receipts' ? receipts : items).length})
          </RadioOption>
        ))}
      </div>

      {current.length === 0 ? (
        <div className={styles.photoPlaceholder}>
          <MagicMirror size={24} />
          Your {kindLabel[kind].toLowerCase()} photos will be attached here
        </div>
      ) : (
        <div className={styles.photoGrid}>
          {current.map((id) => (
            <button
              type="button"
              key={id}
              className={styles.photo}
              onClick={() => setRemoving(id)}
              aria-label="Photo options"
            >
              <img src={photoUrl(id)} alt="" />
            </button>
          ))}
        </div>
      )}

      <Button variant="secondary" onClick={addMenu.open} disabled={busy}>
        <EnchantedFrame size={18} /> {busy ? 'Adding photos...' : 'Add photos'}
      </Button>

      <input
        ref={cameraInput}
        className={styles.hiddenInput}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(event) => {
          void onFiles(event.target.files)
          event.target.value = ''
        }}
      />
      <input
        ref={galleryInput}
        className={styles.hiddenInput}
        type="file"
        accept="image/*"
        multiple
        onChange={(event) => {
          void onFiles(event.target.files)
          event.target.value = ''
        }}
      />

      <ActionSheet
        open={addMenu.isOpen}
        title={`${kindLabel[kind]} photos`}
        onClose={addMenu.close}
        actions={[
          { label: 'Take a photo', onSelect: () => cameraInput.current?.click() },
          { label: 'Choose from gallery', onSelect: () => galleryInput.current?.click() },
        ]}
      />
      <ActionSheet
        open={!!removing}
        title="Photo"
        onClose={() => setRemoving(null)}
        actions={[
          {
            label: 'Remove photo',
            tone: 'danger',
            onSelect: () =>
              onChange(
                kind,
                current.filter((id) => id !== removing),
              ),
          },
        ]}
      />
    </section>
  )
}

export function PhotoGallery({ ids, label }: { ids: string[]; label: string }) {
  if (ids.length === 0) return null
  return (
    <section className={styles.photos} aria-label={label}>
      <div className={styles.photoGrid}>
        {ids.map((id) => {
          const src = photoUrl(id)
          return (
            <div key={id} className={styles.photo}>
              {src ? <img src={src} alt={label} /> : null}
            </div>
          )
        })}
      </div>
    </section>
  )
}
