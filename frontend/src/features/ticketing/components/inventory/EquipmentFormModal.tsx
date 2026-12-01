import { useEffect, useState } from 'react'
import { Boxes } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_STATUSES,
  type Equipment,
  type EquipmentCategory,
  type EquipmentStatus,
} from '../../data/types'
import { Button } from '../ui/Button'
import { SelectField, TextareaField, TextField } from '../ui/Fields'
import { Modal } from '../ui/Modal'

export function EquipmentFormModal({
  open,
  onClose,
  editing,
}: {
  open: boolean
  onClose: () => void
  editing: Equipment | null
}) {
  const { state, addEquipment, updateEquipment } = useAppData()
  const { pushToast } = useToast()

  const [name, setName] = useState('')
  const [category, setCategory] = useState<EquipmentCategory>('Laptop')
  const [tagNumber, setTagNumber] = useState('')
  const [serialNumber, setSerialNumber] = useState('')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [parNumber, setParNumber] = useState('')
  const [parAssignedTo, setParAssignedTo] = useState('ITSD')
  const [amount, setAmount] = useState('45000')
  const [location, setLocation] = useState('ITSD Equipment Room')
  const [status, setStatus] = useState<EquipmentStatus>('Available')
  const [condition, setCondition] = useState('Good')
  const [remarks, setRemarks] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    if (editing) {
      setName(editing.name)
      setCategory(editing.category)
      setTagNumber(editing.tagNumber)
      setSerialNumber(editing.serialNumber)
      setBrand(editing.brand)
      setModel(editing.model)
      setParNumber(editing.parNumber)
      setParAssignedTo(editing.parAssignedTo)
      setAmount(String(editing.amount))
      setLocation(editing.location)
      setStatus(editing.status)
      setCondition(editing.condition)
      setRemarks(editing.remarks ?? '')
    } else {
      setName('')
      setCategory('Laptop')
      setTagNumber(`ITSD-EQ-${String(state.equipment.length + 40)}`)
      setSerialNumber('')
      setBrand('')
      setModel('')
      setParNumber(`PAR-2026-0${String(state.equipment.length + 100)}`)
      setParAssignedTo('ITSD')
      setAmount('45000')
      setLocation('ITSD Equipment Room')
      setStatus('Available')
      setCondition('Good')
      setRemarks('')
    }
    setErrors({})
  }, [open, editing, state.equipment.length])

  function validate(): boolean {
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = 'Equipment name is required.'
    if (!tagNumber.trim()) next.tagNumber = 'Tag number is required.'
    const dupTag = state.equipment.find(
      (e) => e.tagNumber.toLowerCase() === tagNumber.trim().toLowerCase() && e.id !== editing?.id,
    )
    if (dupTag) next.tagNumber = `Tag number already assigned to ${dupTag.name}.`
    if (!serialNumber.trim()) next.serialNumber = 'Serial number is required.'
    if (!brand.trim()) next.brand = 'Brand is required.'
    if (!model.trim()) next.model = 'Model is required.'
    if (!parNumber.trim()) next.parNumber = 'PAR number is required.'
    if (Number.isNaN(Number(amount)) || Number(amount) < 0) next.amount = 'Enter a valid amount.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSave() {
    if (!validate()) return
    const payload = {
      name,
      category,
      tagNumber,
      serialNumber,
      brand,
      model,
      parNumber,
      parAssignedTo,
      amount: Number(amount),
      location,
      status,
      condition,
      remarks,
    }
    if (editing) {
      updateEquipment(editing.id, payload)
      pushToast({
        title: 'Equipment updated',
        description: `${tagNumber.toUpperCase()} (${name}) updated and recorded in audit trail.`,
        variant: 'success',
      })
    } else {
      addEquipment(payload)
      pushToast({
        title: 'Equipment registered',
        description: `${tagNumber.toUpperCase()} (${name}) added to ITSD Equipment Inventory.`,
        variant: 'success',
      })
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? `Edit equipment · ${editing.tagNumber}` : 'Register new equipment'}
      description="Maintain accurate property accountability (PAR), serial, tag, and availability records."
      size="lg"
      icon={
        <span className="confirm-icon confirm-icon--default" aria-hidden="true">
          <Boxes size={19} strokeWidth={2} />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>{editing ? 'Save changes' : 'Add equipment'}</Button>
        </>
      }
    >
      <div className="form-grid">
        <TextField
          label="Equipment name"
          required
          data-autofocus="true"
          value={name}
          error={errors.name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Dell Latitude 5440"
        />
        <SelectField
          label="Equipment category"
          required
          value={category}
          onChange={(e) => setCategory(e.target.value as EquipmentCategory)}
        >
          {EQUIPMENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </SelectField>
        <TextField
          label="Tag number"
          required
          value={tagNumber}
          error={errors.tagNumber}
          onChange={(e) => setTagNumber(e.target.value)}
          placeholder="ITSD-LPT-040"
        />
        <TextField
          label="Serial number"
          required
          value={serialNumber}
          error={errors.serialNumber}
          onChange={(e) => setSerialNumber(e.target.value)}
          placeholder="S/N identifier"
        />
        <TextField
          label="Brand"
          required
          value={brand}
          error={errors.brand}
          onChange={(e) => setBrand(e.target.value)}
          placeholder="e.g., Dell, HP, Epson"
        />
        <TextField
          label="Model"
          required
          value={model}
          error={errors.model}
          onChange={(e) => setModel(e.target.value)}
          placeholder="Model designation"
        />
        <TextField
          label="PAR number"
          required
          value={parNumber}
          error={errors.parNumber}
          onChange={(e) => setParNumber(e.target.value)}
          placeholder="PAR-2026-0140"
        />
        <TextField
          label="PAR assigned to"
          required
          value={parAssignedTo}
          onChange={(e) => setParAssignedTo(e.target.value)}
          placeholder="Office or accountable division"
        />
        <TextField
          label="Property amount (PHP)"
          type="number"
          min={0}
          value={amount}
          error={errors.amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <TextField
          label="Current office / location"
          required
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <SelectField
          label="Availability status"
          value={status}
          onChange={(e) => setStatus(e.target.value as EquipmentStatus)}
        >
          {EQUIPMENT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </SelectField>
        <TextField
          label="Physical condition"
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          placeholder="Excellent, Good, Fair, For servicing"
        />
        <TextareaField
          label="Remarks"
          rows={2}
          containerClassName="form-grid__full"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="Optional notes on accessories, warranty, or custody…"
        />
      </div>
    </Modal>
  )
}
