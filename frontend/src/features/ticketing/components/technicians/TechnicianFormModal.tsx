import { useEffect, useState } from 'react'
import { HardHat } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import type { Availability, Technician } from '../../data/types'
import { Button } from '../ui/Button'
import { SelectField, TextField } from '../ui/Fields'
import { Modal } from '../ui/Modal'

export function TechnicianFormModal({
  open,
  onClose,
  editing,
}: {
  open: boolean
  onClose: () => void
  editing: Technician | null
}) {
  const { addTechnician, updateTechnician } = useAppData()
  const { pushToast } = useToast()

  const [name, setName] = useState('')
  const [position, setPosition] = useState('')
  const [specialization, setSpecialization] = useState('')
  const [contact, setContact] = useState('')
  const [email, setEmail] = useState('')
  const [availability, setAvailability] = useState<Availability>('Available')
  const [capacity, setCapacity] = useState('6')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    if (editing) {
      setName(editing.name)
      setPosition(editing.position)
      setSpecialization(editing.specialization.join(', '))
      setContact(editing.contact)
      setEmail(editing.email)
      setAvailability(editing.availability)
      setCapacity(String(editing.capacity))
    } else {
      setName('')
      setPosition('IT Support Technician')
      setSpecialization('Hardware diagnostics, Preventive maintenance')
      setContact('')
      setEmail('')
      setAvailability('Available')
      setCapacity('6')
    }
    setErrors({})
  }, [open, editing])

  function handleSave() {
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = 'Full name is required.'
    if (!position.trim()) next.position = 'Position is required.'
    if (!contact.trim()) next.contact = 'Contact number is required.'
    if (!email.trim()) next.email = 'Official email is required.'
    const cap = Number(capacity)
    if (Number.isNaN(cap) || cap < 1 || cap > 20) next.capacity = 'Capacity must be between 1 and 20.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const specs = specialization
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const payload = {
      name,
      position,
      specialization: specs.length > 0 ? specs : ['General IT Support'],
      contact,
      email,
      availability,
      capacity: cap,
      active: editing ? editing.active : true,
    }

    if (editing) {
      updateTechnician(editing.id, payload)
      pushToast({
        title: 'Technician updated',
        description: `${name} record updated and logged in audit trail.`,
        variant: 'success',
      })
    } else {
      addTechnician(payload)
      pushToast({
        title: 'Technician added',
        description: `${name} added to the ITSD technical personnel roster.`,
        variant: 'success',
      })
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? `Edit technician · ${editing.name}` : 'Add ITSD technician'}
      description="Manage ITSD technical personnel records for repair and CCTV work assignments."
      size="md"
      icon={
        <span className="confirm-icon confirm-icon--default" aria-hidden="true">
          <HardHat size={19} strokeWidth={2} />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>{editing ? 'Save changes' : 'Add technician'}</Button>
        </>
      }
    >
      <div className="form-grid">
        <TextField
          label="Full name"
          required
          data-autofocus="true"
          value={name}
          error={errors.name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Engr. Marco Villanueva"
        />
        <TextField
          label="Position"
          required
          value={position}
          error={errors.position}
          onChange={(e) => setPosition(e.target.value)}
          placeholder="Computer Repair Specialist"
        />
        <TextField
          label="Contact number"
          required
          value={contact}
          error={errors.contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="0917 000 0000"
        />
        <TextField
          label="Official email"
          required
          type="email"
          value={email}
          error={errors.email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@valencia.gov.ph"
        />
        <SelectField
          label="Availability"
          value={availability}
          onChange={(e) => setAvailability(e.target.value as Availability)}
        >
          <option value="Available">Available</option>
          <option value="On Assignment">On Assignment</option>
          <option value="On Leave">On Leave</option>
        </SelectField>
        <TextField
          label="Ticket capacity"
          type="number"
          min={1}
          max={20}
          value={capacity}
          error={errors.capacity}
          onChange={(e) => setCapacity(e.target.value)}
        />
        <TextField
          label="Specializations (comma-separated)"
          containerClassName="form-grid__full"
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          placeholder="Hardware diagnostics, Printer servicing, Networking"
        />
      </div>
    </Modal>
  )
}
