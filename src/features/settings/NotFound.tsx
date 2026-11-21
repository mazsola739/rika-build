import { useNavigate } from 'react-router'
import { Page } from '../../components/Page'
import { Button, EmptyState } from '../../components/ui'
import { StarPinOff } from '../../icons'

export function NotFound() {
  const navigate = useNavigate()
  return (
    <Page title="Not found" backTo="/">
      <EmptyState
        icon={<StarPinOff size={28} />}
        title="This page doesn't exist"
        action={<Button onClick={() => navigate('/')}>Go home</Button>}
      />
    </Page>
  )
}
