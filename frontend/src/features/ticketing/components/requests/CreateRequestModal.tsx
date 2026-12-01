import { useEffect, useMemo, useState } from 'react'
import { ClipboardPlus } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import {
  PRIORITIES,
  REQUEST_CATEGORIES,
  SERVICE_TYPES,
  type Priority,
  type RequestCategory,
  type ServiceType,
} from '../../data/types'
import { Button } from '../ui/Button'
import { Callout } from '../ui/Callout'
import { SelectField, TextareaField, TextField } from '../ui/Fields'
import { Modal } from '../ui/Modal'

export function CreateRequestModal({
  open,
  onClose,
  defaultType = 'Hardware Repair',
  lockType = false,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  defaultType?: ServiceType
  lockType?: boolean
  onCreated?: (id: string) => void
}) {
  const { state, createRequest } = useAppData()
  const { pushToast } = useToast()

  const activeOffices = useMemo(
    () => state.offices.filter((office) => office.active),
    [state.offices],
  )

  const suggestedIbr = useMemo(() => {
    const maxIbr = state.requests.reduce((max, item) => {
      const match = item.ibrNumber.match(/(\d+)$/)
      return Math.max(max, match ? Number(match[1]) : 2000)
    }, 2000)
    return `IBR-2026-${maxIbr + 1}`
  }, [state.requests])

  const [type, setType] = useState<ServiceType>(defaultType)
  const [category, setCategory] = useState<RequestCategory>('System Unit')
  const [priority, setPriority] = useState<Priority>('Medium')
  const [officeCode, setOfficeCode] = useState<string>(activeOffices[0]?.code ?? 'CMO')
  const [requesterName, setRequesterName] = useState('')
  const [contactNumber, setContactNumber] = useState('')
  const [telephoneNumber, setTelephoneNumber] = useState('')
  const [email, setEmail] = useState('')
  const [ibrNumber, setIbrNumber] = useState('')
  const [equipmentId, setEquipmentId] = useState('')
  const [equipmentCustom, setEquipmentCustom] = useState('')
  const [powerCord, setPowerCord] = useState<'Available' | 'Not Available'>('Available')
  const [powerLevel, setPowerLevel] = useState<'Stable' | 'Fluctuating' | 'No Power Source'>('Stable')
  const [cctvLocation, setCctvLocation] = useState('')
  const [cameraId, setCameraId] = useState('')
  const [preferredSchedule, setPreferredSchedule] = useState('2026-12-03T10:00')
  const [expectedReturn, setExpectedReturn] = useState('2026-12-08')
  const [purpose, setPurpose] = useState('')
  const [summary, setSummary] = useState('')
  const [details, setDetails] = useState('')
  const [adminRemarks, setAdminRemarks] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    const firstOffice = activeOffices[0]
    setType(defaultType)
    setCategory(defaultType === 'CCTV Review' ? 'CCTV Surveillance' : 'System Unit')
    setPriority('Medium')
    setOfficeCode(firstOffice?.code ?? 'CMO')
    setRequesterName('')
    setContactNumber('')
    setTelephoneNumber(firstOffice?.contact ?? '')
    setEmail('')
    setIbrNumber(suggestedIbr)
    setEquipmentId('')
    setEquipmentCustom('')
    setPowerCord('Available')
    setPowerLevel('Stable')
    setCctvLocation('')
    setCameraId('')
    setPreferredSchedule('2026-12-03T10:00')
    setExpectedReturn('2026-12-08')
    setPurpose('')
    setSummary('')
    setDetails('')
    setAdminRemarks('')
    setErrors({})
  }, [open, defaultType, activeOffices, suggestedIbr])

  function handleOfficeChange(nextCode: string) {
    setOfficeCode(nextCode)
    const found = state.offices.find((office) => office.code === nextCode)
    if (found) {
      setTelephoneNumber(found.contact)
    }
  }

  function handleEquipmentSelect(nextId: string) {
    setEquipmentId(nextId)
    if (!nextId) return
    const found = state.equipment.find((item) => item.id === nextId)
    if (found) {
      setEquipmentCustom(`${found.name} · ${found.tagNumber}`)
      if (REQUEST_CATEGORIES.includes(found.category as RequestCategory)) {
        setCategory(found.category as RequestCategory)
      }
    }
  }

  // Duplicate detection (Business Rule #11)
  const duplicateIbr = useMemo(() => {
    const trimmed = ibrNumber.trim().toLowerCase()
    if (!trimmed) return null
    return state.requests.find((req) => req.ibrNumber.toLowerCase() === trimmed) ?? null
  }, [ibrNumber, state.requests])

  const possibleDuplicate = useMemo(() => {
    const eq = equipmentCustom.trim().toLowerCase()
    const sum = summary.trim().toLowerCase()
    if (!eq && sum.length < 6) return null
    return (
      state.requests.find(
        (req) =>
          req.status !== 'Completed' &&
          req.status !== 'Rejected' &&
          req.status !== 'Cancelled' &&
          req.officeCode === officeCode &&
          req.type === type &&
          ((eq && req.equipment?.toLowerCase().includes(eq)) ||
            (sum.length >= 6 && req.summary.toLowerCase() === sum)),
      ) ?? null
    )
  }, [equipmentCustom, summary, officeCode, type, state.requests])

  function validate(): boolean {
    const next: Record<string, string> = {}
    if (!requesterName.trim()) next.requesterName = 'Requester name is required.'
    if (!contactNumber.trim()) next.contactNumber = 'Contact number is required.'
    if (!ibrNumber.trim()) next.ibrNumber = 'IBR number is required.'
    if (duplicateIbr) next.ibrNumber = `IBR number already used by ${duplicateIbr.ticketNumber}.`
    if (!summary.trim()) next.summary = 'Provide a short request summary.'
    if (!details.trim()) next.details = 'Describe the request details.'
    if (type === 'Hardware Repair' && !equipmentCustom.trim()) {
      next.equipment = 'Select or enter the hardware unit for repair.'
    }
    if (type === 'CCTV Review' && !cctvLocation.trim()) {
      next.cctvLocation = 'Specify the CCTV incident location.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit() {
    if (!validate()) return
    const result = createRequest({
      type,
      category,
      priority,
      requesterName,
      officeCode,
      contactNumber,
      telephoneNumber,
      email: email.trim() || `${requesterName.toLowerCase().replace(/[^a-z]+/g, '.')}@valencia.gov.ph`,
      ibrNumber,
      summary,
      details,
      equipment: equipmentCustom.trim() || undefined,
      equipmentId: equipmentId || undefined,
      powerCord: type === 'Hardware Repair' ? powerCord : undefined,
      powerLevel: type === 'Hardware Repair' ? powerLevel : undefined,
      cctvLocation: type === 'CCTV Review' ? cctvLocation : undefined,
      cameraId: type === 'CCTV Review' ? cameraId : undefined,
      purpose: type !== 'Hardware Repair' ? purpose || summary : undefined,
      preferredSchedule:
        type === 'CCTV Review' && preferredSchedule ? `${preferredSchedule}:00+08:00` : undefined,
      expectedReturn:
        type === 'Equipment Borrowing' && expectedReturn ? `${expectedReturn}T17:00:00+08:00` : undefined,
      adminRemarks,
    })

    pushToast({
      title: 'Service request logged',
      description: `${result.ticketNumber} (${result.ibrNumber}) was created and queued for administrative review.`,
      variant: 'success',
    })
    onClose()
    onCreated?.(result.id)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={lockType ? `Log ${defaultType.toLowerCase()} request` : 'Log service request'}
      description="Digitized ICT/ITSD Service Request Form. Captures original paper-form fields and assigns a unique tracking number."
      size="lg"
      icon={
        <span className="confirm-icon confirm-icon--default" aria-hidden="true">
          <ClipboardPlus size={19} strokeWidth={2} />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Create service request</Button>
        </>
      }
    >
      {possibleDuplicate ? (
        <Callout tone="warning" title="Potential duplicate request detected">
          An open {possibleDuplicate.type.toLowerCase()} request ({possibleDuplicate.ticketNumber})
          already exists for {possibleDuplicate.officeName}: “{possibleDuplicate.summary}”. Verify
          this is a distinct request before submitting.
        </Callout>
      ) : null}

      <p className="form-section-title">1. Requester &amp; office information</p>
      <div className="form-grid">
        <SelectField
          label="Requesting office"
          required
          value={officeCode}
          onChange={(event) => handleOfficeChange(event.target.value)}
        >
          {activeOffices.map((office) => (
            <option key={office.code} value={office.code}>
              {office.code} — {office.name}
            </option>
          ))}
        </SelectField>
        <TextField
          label="IBR number"
          required
          value={ibrNumber}
          error={errors.ibrNumber}
          onChange={(event) => {
            setIbrNumber(event.target.value)
            setErrors((prev) => ({ ...prev, ibrNumber: '' }))
          }}
          placeholder="IBR-2026-2059"
        />
        <TextField
          label="Requester full name"
          required
          data-autofocus="true"
          value={requesterName}
          error={errors.requesterName}
          onChange={(event) => {
            setRequesterName(event.target.value)
            setErrors((prev) => ({ ...prev, requesterName: '' }))
          }}
          placeholder="e.g., Maria L. Santos"
        />
        <TextField
          label="Contact number (mobile)"
          required
          value={contactNumber}
          error={errors.contactNumber}
          onChange={(event) => {
            setContactNumber(event.target.value)
            setErrors((prev) => ({ ...prev, contactNumber: '' }))
          }}
          placeholder="0917 000 0000"
        />
        <TextField
          label="Telephone number (office)"
          value={telephoneNumber}
          onChange={(event) => setTelephoneNumber(event.target.value)}
          placeholder="(088) 555-0100"
        />
        <TextField
          label="Email address"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="requester@valencia.gov.ph"
        />
      </div>

      <p className="form-section-title">2. Service &amp; equipment details</p>
      <div className="form-grid">
        <SelectField
          label="Service type"
          required
          disabled={lockType}
          value={type}
          onChange={(event) => {
            const next = event.target.value as ServiceType
            setType(next)
            if (next === 'CCTV Review') setCategory('CCTV Surveillance')
          }}
        >
          {SERVICE_TYPES.map((serviceType) => (
            <option key={serviceType} value={serviceType}>
              {serviceType}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Category"
          value={category}
          onChange={(event) => setCategory(event.target.value as RequestCategory)}
        >
          {REQUEST_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Priority"
          value={priority}
          onChange={(event) => setPriority(event.target.value as Priority)}
        >
          {PRIORITIES.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </SelectField>

        {type !== 'CCTV Review' ? (
          <SelectField
            label="Link registered equipment (optional)"
            value={equipmentId}
            onChange={(event) => handleEquipmentSelect(event.target.value)}
          >
            <option value="">Not linked / enter manually below</option>
            {state.equipment.map((item) => (
              <option key={item.id} value={item.id}>
                {item.tagNumber} — {item.name} ({item.status})
              </option>
            ))}
          </SelectField>
        ) : (
          <TextField
            label="Camera identification"
            value={cameraId}
            onChange={(event) => setCameraId(event.target.value)}
            placeholder="e.g., CAM-04"
          />
        )}

        {type !== 'CCTV Review' ? (
          <TextField
            label="Equipment description / tag"
            required={type === 'Hardware Repair'}
            containerClassName="form-grid__full"
            value={equipmentCustom}
            error={errors.equipment}
            onChange={(event) => {
              setEquipmentCustom(event.target.value)
              setErrors((prev) => ({ ...prev, equipment: '' }))
            }}
            placeholder="e.g., HP ProDesk 400 G7 · ITSD-SYS-026"
          />
        ) : (
          <>
            <TextField
              label="CCTV location"
              required
              value={cctvLocation}
              error={errors.cctvLocation}
              onChange={(event) => {
                setCctvLocation(event.target.value)
                setErrors((prev) => ({ ...prev, cctvLocation: '' }))
              }}
              placeholder="e.g., City Hall Main Lobby, Ground Floor"
            />
            <TextField
              label="Requested schedule"
              type="datetime-local"
              value={preferredSchedule}
              onChange={(event) => setPreferredSchedule(event.target.value)}
            />
          </>
        )}

        {type === 'Hardware Repair' ? (
          <>
            <SelectField
              label="Power cord availability"
              value={powerCord}
              onChange={(event) =>
                setPowerCord(event.target.value as 'Available' | 'Not Available')
              }
            >
              <option value="Available">Available</option>
              <option value="Not Available">Not Available</option>
            </SelectField>
            <SelectField
              label="Power level"
              value={powerLevel}
              onChange={(event) =>
                setPowerLevel(
                  event.target.value as 'Stable' | 'Fluctuating' | 'No Power Source',
                )
              }
            >
              <option value="Stable">Stable</option>
              <option value="Fluctuating">Fluctuating</option>
              <option value="No Power Source">No Power Source</option>
            </SelectField>
          </>
        ) : null}

        {type === 'Equipment Borrowing' ? (
          <>
            <TextField
              label="Activity / purpose"
              value={purpose}
              onChange={(event) => setPurpose(event.target.value)}
              placeholder="e.g., Barangay budget briefing"
            />
            <TextField
              label="Expected return date"
              type="date"
              value={expectedReturn}
              onChange={(event) => setExpectedReturn(event.target.value)}
            />
          </>
        ) : null}

        <TextField
          label="Request summary"
          required
          containerClassName="form-grid__full"
          value={summary}
          error={errors.summary}
          onChange={(event) => {
            setSummary(event.target.value)
            setErrors((prev) => ({ ...prev, summary: '' }))
          }}
          placeholder="Concise title of the reported issue or request"
        />
        <TextareaField
          label="Request details"
          required
          rows={3}
          containerClassName="form-grid__full"
          value={details}
          error={errors.details}
          onChange={(event) => {
            setDetails(event.target.value)
            setErrors((prev) => ({ ...prev, details: '' }))
          }}
          placeholder="Detailed description from the paper ICT/ITSD Service Request Form…"
        />
        <TextareaField
          label="Initial administrative remarks"
          rows={2}
          containerClassName="form-grid__full"
          value={adminRemarks}
          onChange={(event) => setAdminRemarks(event.target.value)}
          placeholder="Optional intake notes…"
        />
      </div>
    </Modal>
  )
}
