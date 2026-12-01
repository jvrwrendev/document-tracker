import { useEffect, useState } from 'react'
import { Building2 } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import type { Office } from '../../data/types'
import { Button } from '../ui/Button'
import { TextField } from '../ui/Fields'
import { Modal } from '../ui/Modal'

export function OfficeFormModal({
  open,
  onClose,
  editing,
}: {
  open: boolean
  onClose: () => void
  editing: Office | null
}) {
  const { state, addOffice, updateOffice } = useAppData()
  const { pushToast } = useToast()

  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [shortName, setShortName] = useState('')
  const [address, setAddress] = useState('')
  const [contact, setContact] = useState('')
  const [email, setEmail] = useState('')
  const [representative, setRepresentative] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    if (editing) {
      setCode(editing.code)
      setName(editing.name)
      setShortName(editing.shortName)
      setAddress(editing.address)
      setContact(editing.contact)
      setEmail(editing.email)
      setRepresentative(editing.representative)
    } else {
      setCode('')
      setName('')
      setShortName('')
      setAddress('City Hall, Valencia, Bukidnon')
      setContact('(088) 555-01')
      setEmail('')
      setRepresentative('')
    }
    setErrors({})
  }, [open, editing])

  function handleSave() {
    const next: Record<string, string> = {}
    const cleanCode = code.trim().toUpperCase()
    if (!editing) {
      if (!cleanCode) next.code = 'Office code is required.'
      else if (state.offices.some((o) => o.code.toUpperCase() === cleanCode)) {
        next.code = `Office code ${cleanCode} already exists.`
      }
    }
    if (!name.trim()) next.name = 'Official office name is required.'
    if (!representative.trim()) next.representative = 'Designated office representative is required.'
    if (!contact.trim()) next.contact = 'Contact number is required.'
    if (!email.trim()) next.email = 'Official email is required.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    if (editing) {
      updateOffice(editing.code, {
        name,
        shortName: shortName.trim() || name,
        address,
        contact,
        email,
        representative,
        active: editing.active,
      })
      pushToast({
        title: 'Office updated',
        description: `${editing.code} — ${name} details saved and logged in audit trail.`,
        variant: 'success',
      })
    } else {
      addOffice({
        code: cleanCode,
        name,
        shortName: shortName.trim() || name,
        address,
        contact,
        email,
        representative,
        active: true,
      })
      pushToast({
        title: 'Office registered',
        description: `${cleanCode} — ${name} added to the Valencia City office registry.`,
        variant: 'success',
      })
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? `Edit office · ${editing.code}` : 'Register government office'}
      description="Maintain City Government of Valencia office records, representatives, and official contacts."
      size="md"
      icon={
        <span className="confirm-icon confirm-icon--default" aria-hidden="true">
          <Building2 size={19} strokeWidth={2} />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>{editing ? 'Save changes' : 'Register office'}</Button>
        </>
      }
    >
      <div className="form-grid">
        <TextField
          label="Office code"
          required
          disabled={Boolean(editing)}
          data-autofocus={!editing ? 'true' : undefined}
          value={code}
          error={errors.code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="e.g., CGSO"
        />
        <TextField
          label="Short name"
          value={shortName}
          onChange={(e) => setShortName(e.target.value)}
          placeholder="e.g., General Services Office"
        />
        <TextField
          label="Official office name"
          required
          containerClassName="form-grid__full"
          value={name}
          error={errors.name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., City General Services Office"
        />
        <TextField
          label="Designated representative"
          required
          value={representative}
          error={errors.representative}
          onChange={(e) => setRepresentative(e.target.value)}
          placeholder="Full name"
        />
        <TextField
          label="Contact number"
          required
          value={contact}
          error={errors.contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="(088) 555-0115"
        />
        <TextField
          label="Official email address"
          required
          type="email"
          containerClassName="form-grid__full"
          value={email}
          error={errors.email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="office@valencia.gov.ph"
        />
        <TextField
          label="Office address / location"
          containerClassName="form-grid__full"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="City Hall, Valencia, Bukidnon"
        />
      </div>
    </Modal>
  )
}
