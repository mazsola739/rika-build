import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

import { useSwitchWorkspace, useWorkspaces } from '../../api/hooks'
import { Option, OptionList, useNotify } from '../../components/overlays'
import { Page } from '../../components/Page'
import { Button, SectionTitle } from '../../components/ui'

/** Each workspace has its own companies, projects, requisitions and GRNs. */
export function WorkspacePage() {
  const { data } = useWorkspaces()
  const switchWorkspace = useSwitchWorkspace()
  const notify = useNotify()
  const navigate = useNavigate()
  const [selected, setSelected] = useState<string | null>(null)

  useEffect(() => {
    if (data) setSelected(data.currentId)
  }, [data])

  return (
    <Page
      title="Switch guild"
      nav="menu"
      footer={
        <Button
          block
          disabled={!data || selected === data.currentId || switchWorkspace.isPending}
          onClick={() =>
            selected &&
            switchWorkspace.mutate(selected, {
              onSuccess: () => {
                notify('Successfully saved changes!', 'success')
                navigate('/')
              },
            })
          }
        >
          Apply
        </Button>
      }
    >
      <SectionTitle>Realm</SectionTitle>
      <div style={{ background: 'var(--rb-surface)' }}>
        <OptionList>
          {data?.workspaces.map((workspace) => (
            <Option
              key={workspace.id}
              title={workspace.name}
              selected={workspace.id === selected}
              onSelect={() => setSelected(workspace.id)}
            />
          ))}
        </OptionList>
      </div>
    </Page>
  )
}
