import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  Info,
  LogOut,
  Settings,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import { administrator } from '../../data/mockData'
import { formatFullDate } from '../../data/format'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { Callout } from '../ui/Callout'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Dropdown, DropdownDivider, DropdownItem, DropdownLabel } from '../ui/Dropdown'
import { Modal } from '../ui/Modal'

export function ProfileMenu() {
  const { pendingCount } = useAppData()
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const [signOutOpen, setSignOutOpen] = useState(false)

  function handleSignOut() {
    setSignOutOpen(false)
    pushToast({
      title: 'Signed out',
      description: 'Your administrative session has ended.',
      variant: 'info',
    })
    navigate('/ticketing/signed-out')
  }

  return (
    <>
      <Dropdown
        width={252}
        menuLabel="Administrator menu"
        trigger={(props) => (
          <button
            type="button"
            className="profile-trigger"
            aria-label="Open administrator profile menu"
            {...props}
          >
            <Avatar initials={administrator.initials} size={34} />
            <span className="profile-trigger__text">
              <span className="profile-trigger__name">{administrator.name}</span>
              <span className="profile-trigger__role">Administrator</span>
            </span>
            <ChevronDown size={15} className="profile-trigger__chevron" aria-hidden="true" />
          </button>
        )}
      >
        <DropdownLabel>Signed in as</DropdownLabel>
        <div className="dropdown__account">
          <Avatar initials={administrator.initials} size={36} />
          <div className="dropdown__account-text">
            <p className="dropdown__account-name">{administrator.name}</p>
            <p className="dropdown__account-email">{administrator.email}</p>
          </div>
        </div>
        <DropdownDivider />
        <DropdownItem icon={UserRound} onClick={() => setProfileOpen(true)}>
          My profile
        </DropdownItem>
        <DropdownItem icon={Settings} onClick={() => navigate('/ticketing/settings')}>
          System settings
        </DropdownItem>
        <DropdownDivider />
        <DropdownItem icon={LogOut} danger onClick={() => setSignOutOpen(true)}>
          Sign out
        </DropdownItem>
      </Dropdown>

      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title="Administrator profile"
        description="Your ITSD administrative account and current session."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setProfileOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                setProfileOpen(false)
                navigate('/ticketing/settings')
              }}
            >
              Open system settings
            </Button>
          </>
        }
      >
        <div className="profile-card">
          <Avatar initials={administrator.initials} size={52} />
          <div>
            <p className="profile-card__name">{administrator.name}</p>
            <p className="profile-card__role">{administrator.role}</p>
            <span className="profile-card__badge">
              <ShieldCheck size={12} />
              Administrator access
            </span>
          </div>
        </div>

        <dl className="profile-grid">
          <div className="profile-grid__item">
            <dt>Email address</dt>
            <dd>{administrator.email}</dd>
          </div>
          <div className="profile-grid__item">
            <dt>Contact number</dt>
            <dd>{administrator.phone}</dd>
          </div>
          <div className="profile-grid__item">
            <dt>Office</dt>
            <dd>Information Technology Services Division</dd>
          </div>
          <div className="profile-grid__item">
            <dt>Access level</dt>
            <dd>Full administrative access</dd>
          </div>
          <div className="profile-grid__item">
            <dt>Current session</dt>
            <dd>{formatFullDate()}</dd>
          </div>
          <div className="profile-grid__item">
            <dt>Pending decisions</dt>
            <dd>{pendingCount} service requests</dd>
          </div>
        </dl>

        <Callout tone="info" title="Administrative access">
          This console is limited to authorized ITSD personnel. Requests reviewed, approved or
          rejected from this account are recorded in the audit trail.
        </Callout>
      </Modal>

      <ConfirmDialog
        open={signOutOpen}
        onClose={() => setSignOutOpen(false)}
        onConfirm={handleSignOut}
        title="Sign out of the admin console"
        description="You will need to sign in again to access ITSD administrative records."
        confirmLabel="Sign out"
        tone="default"
        icon={
          <span className="confirm-icon confirm-icon--danger" aria-hidden="true">
            <LogOut size={20} />
          </span>
        }
      >
        <div className="signout-note">
          <Info size={15} />
          <span>Any unsaved form entries will be discarded.</span>
        </div>
      </ConfirmDialog>
    </>
  )
}
