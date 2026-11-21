import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useDefaults } from '../../api/hooks'
import type { GrnMethod } from '../../api/types'
import { Page } from '../../components/Page'
import { CardToggle, CompanyPicker, ProjectPicker, SupplierPicker } from '../../components/pickers'
import { Button, TextInput } from '../../components/ui'
import { RuneHash, StarPin } from '../../icons'
import { methodLabel } from '../shared/labels'
import styles from './grn.module.css'
import { methodIcon } from './shared'

type FilterBy = 'order' | 'projectSupplier'

export function OrderSearch() {
  const navigate = useNavigate()
  const { data: defaults } = useDefaults()
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [method, setMethod] = useState<GrnMethod | null>(null)
  const [filterBy, setFilterBy] = useState<FilterBy>('order')
  const [orderNumber, setOrderNumber] = useState('')
  const [projectId, setProjectId] = useState<string | null>(null)
  const [supplierId, setSupplierId] = useState<string | null>(null)

  useEffect(() => {
    if (defaults && !method) setMethod(defaults.grnMethod)
  }, [defaults, method])

  const valid =
    !!companyId &&
    !!method &&
    (filterBy === 'order' ? orderNumber.trim().length > 0 : !!projectId && !!supplierId)

  const search = () => {
    if (!companyId || !method) return
    const params = new URLSearchParams({ companyId, method })
    if (filterBy === 'order') params.set('orderNumber', orderNumber.trim())
    else if (projectId && supplierId) {
      params.set('projectId', projectId)
      params.set('supplierId', supplierId)
    }
    navigate(`/grn/orders?${params}`)
  }

  return (
    <Page
      title="New arrival: find the pact"
      backTo="/grn"
      footer={
        <Button block disabled={!valid} onClick={search}>
          Search
        </Button>
      }
    >
      <div className={styles.form}>
        <CompanyPicker
          value={companyId}
          onChange={(company) => {
            if (company.id !== companyId) setProjectId(null)
            setCompanyId(company.id)
          }}
        />
        {method && (
          <CardToggle
            label="Cart arrival type"
            value={method}
            onChange={setMethod}
            options={[
              { value: 'Delivery', label: methodLabel.Delivery, icon: methodIcon.Delivery },
              { value: 'Return', label: methodLabel.Return, icon: methodIcon.Return },
            ]}
          />
        )}
        <CardToggle
          label="Filter by"
          value={filterBy}
          onChange={setFilterBy}
          options={[
            { value: 'order', label: 'Pact number', icon: RuneHash },
            { value: 'projectSupplier', label: 'Quest & merchant', icon: StarPin },
          ]}
        />
        {filterBy === 'order' ? (
          <TextInput
            label="Pact number"
            placeholder="E.g. 71567"
            inputMode="numeric"
            maxLength={15}
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && valid && search()}
          />
        ) : (
          <>
            <ProjectPicker
              companyId={companyId}
              value={projectId}
              onChange={(project) => setProjectId(project.id)}
            />
            <SupplierPicker
              value={supplierId}
              onChange={(supplier) => setSupplierId(supplier.id)}
            />
          </>
        )}
      </div>
    </Page>
  )
}
