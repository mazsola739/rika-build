import { useEffect, useId, useState } from 'react'
import { useDefaults, useResetDemo, useSaveDefaults } from '../../api/hooks'
import type { AppDefaults } from '../../api/types'
import { useConfirm, useNotify } from '../../components/overlays'
import { Page } from '../../components/Page'
import { Button, RadioOption, SectionTitle } from '../../components/ui'
import { FairyPalette, StarMoon, Sun, SunAndMoon } from '../../icons'
import { type ModePreference, type Palette, useTheme } from '../../theme/ThemeContext'
import { methodLabel, typeLabel } from '../shared/labels'
import styles from './SettingsPage.module.css'

const palettes: { value: Palette; label: string; swatches: string[] }[] = [
  {
    value: 'petrol',
    label: 'Petrol',
    swatches: ['#3483CA', '#0067A7', '#4A408C', '#7C8C14', '#F69402'],
  },
  {
    value: 'teal',
    label: 'Teal',
    swatches: ['#3483CA', '#0D7CBB', '#4A408C', '#7C8C14', '#F69402'],
  },
]

const modes: { value: ModePreference; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: StarMoon },
  { value: 'system', label: 'System', icon: SunAndMoon },
]

export function SettingsPage() {
  const id = useId()
  const { palette, setPalette, modePreference, setModePreference } = useTheme()
  const { data: saved } = useDefaults()
  const saveDefaults = useSaveDefaults()
  const resetDemo = useResetDemo()
  const notify = useNotify()
  const confirm = useConfirm()
  const [defaults, setDefaults] = useState<AppDefaults | null>(null)

  useEffect(() => {
    if (saved) setDefaults(saved)
  }, [saved])

  const changed =
    !!saved &&
    !!defaults &&
    (saved.requisitionType !== defaults.requisitionType || saved.grnMethod !== defaults.grnMethod)

  return (
    <Page
      title="Spellbook"
      nav="menu"
      footer={
        <Button
          block
          disabled={!changed || saveDefaults.isPending}
          onClick={() =>
            defaults &&
            saveDefaults.mutate(defaults, {
              onSuccess: () => notify('Successfully saved changes!', 'success'),
            })
          }
        >
          Apply
        </Button>
      }
    >
      <SectionTitle>Appearance</SectionTitle>
      <div className={styles.group}>
        <p className={styles.groupLabel}>
          <FairyPalette size={16} /> Colour palette
        </p>
        <div className={styles.palettes} role="radiogroup" aria-label="Colour palette">
          {palettes.map((option) => (
            <RadioOption
              key={option.value}
              name={`${id}-palette`}
              checked={palette === option.value}
              className={styles.palette}
              onChange={() => setPalette(option.value)}
            >
              <span className={styles.swatches} aria-hidden>
                {option.swatches.map((color) => (
                  <span key={color} style={{ background: color }} />
                ))}
              </span>
              <span>{option.label}</span>
            </RadioOption>
          ))}
        </div>

        <p className={styles.groupLabel}>Theme</p>
        <div className={styles.segmented} role="radiogroup" aria-label="Theme">
          {modes.map(({ value, label, icon: Icon }) => (
            <RadioOption
              key={value}
              name={`${id}-theme`}
              checked={modePreference === value}
              onChange={() => setModePreference(value)}
            >
              <Icon size={18} />
              {label}
            </RadioOption>
          ))}
        </div>
      </div>

      <SectionTitle>App behaviour</SectionTitle>
      {defaults && (
        <div className={styles.group}>
          <p className={styles.groupLabel}>Default wish type</p>
          <div className={styles.segmented} role="radiogroup" aria-label="Default wish type">
            {(['Material', 'Plant'] as const).map((value) => (
              <RadioOption
                key={value}
                name={`${id}-type`}
                checked={defaults.requisitionType === value}
                onChange={() => setDefaults({ ...defaults, requisitionType: value })}
              >
                {typeLabel[value]}
              </RadioOption>
            ))}
          </div>
          <p className={styles.groupLabel}>Default cart arrival type</p>
          <div
            className={styles.segmented}
            role="radiogroup"
            aria-label="Default cart arrival type"
          >
            {(['Delivery', 'Return'] as const).map((value) => (
              <RadioOption
                key={value}
                name={`${id}-method`}
                checked={defaults.grnMethod === value}
                onChange={() => setDefaults({ ...defaults, grnMethod: value })}
              >
                {methodLabel[value]}
              </RadioOption>
            ))}
          </div>
        </div>
      )}

      <SectionTitle>Demo</SectionTitle>
      <div className={styles.group}>
        <Button
          variant="danger"
          block
          disabled={resetDemo.isPending}
          onClick={async () => {
            const ok = await confirm({
              title: 'Reset demo data',
              body: 'All wish scrolls and cart arrivals go back to the original sample data.',
              confirmLabel: 'Reset',
              tone: 'danger',
            })
            if (ok)
              resetDemo.mutate(undefined, { onSuccess: () => notify('Demo data reset', 'success') })
          }}
        >
          Reset demo data
        </Button>
        <p className={styles.version}>Version {__APP_VERSION__}</p>
      </div>
    </Page>
  )
}
