import { useEffect, useMemo, useState } from 'react'
import { PackageCheck } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import { formatDate, NOW, peso } from '../../data/format'
import type { ServiceRequest } from '../../data/types'
import { Button } from '../ui/Button'
import { Callout } from '../ui/Callout'
import { SelectField, TextareaField, TextField } from '../ui/Fields'
import { Modal } from '../ui/Modal'

export function BorrowerSlipModal({
  request,
  open,
  onClose,
}: {
  request: ServiceRequest | null
  open: boolean
  onClose: () => void
}) {
  const { state, releaseBorrowedEquipment } = useAppData()
  const { pushToast } = useToast()

  const availableEquipment = useMemo(
    () => state.equipment.filter((item) => item.status === 'Available'),
    [state.equipment],
  )

  const [equipmentId, setEquipmentId] = useState('')
  const [activity, setActivity] = useState('')
  const [purpose, setPurpose] = useState('')
  const [recommendedApproval, setRecommendedApproval] = useState('ITSD Division Head')
  const [borrowedSignature, setBorrowedSignature] = useState('')
  const [expectedReturn, setExpectedReturn] = useState('2026-12-08')
  const [remarks, setRemarks] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open || !request) return
    const requestedUnit = request.equipmentId
      ? state.equipment.find((e) => e.id === request.equipmentId)
      : undefined
    const defaultId =
      requestedUnit && requestedUnit.status === 'Available'
        ? requestedUnit.id
        : availableEquipment[0]?.id ?? ''
    setEquipmentId(defaultId)
    setActivity(request.activity ?? request.summary)
    setPurpose(request.purpose ?? request.summary)
    setRecommendedApproval(request.recommendedApproval ?? 'ITSD Division Head')
    setBorrowedSignature(request.requesterName)
    setExpectedReturn(request.expectedReturn ? request.expectedReturn.slice(0, 10) : '2026-12-08')
    setRemarks('')
    setError('')
  }, [open, request, state.equipment, availableEquipment])

  if (!request) return null

  const requestedUnit = request.equipmentId
    ? state.equipment.find((e) => e.id === request.equipmentId)
    : undefined
  const requestedUnavailable = Boolean(requestedUnit && requestedUnit.status !== 'Available')
  const selectedUnit = state.equipment.find((item) => item.id === equipmentId)

  function handleConfirm() {
    if (!request) return
    if (!selectedUnit || selectedUnit.status !== 'Available') {
      setError('Selected equipment is not available. Choose an Available unit before releasing.')
      return
    }
    if (!borrowedSignature.trim()) {
      setError('Borrower signature / printed name confirmation is required on the Borrower Slip.')
      return
    }
    if (!expectedReturn) {
      setError('Specify the committed return date.')
      return
    }
    releaseBorrowedEquipment(request.id, {
      equipmentId: selectedUnit.id,
      activity,
      purpose,
      recommendedApproval,
      borrowedSignature,
      expectedReturn,
      remarks,
    })
    pushToast({
      title: 'Equipment released',
      description: `${selectedUnit.name} (${selectedUnit.tagNumber}) released to ${request.officeCode}. Inventory updated to Borrowed.`,
      variant: 'success',
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Complete Borrower Slip & Release Equipment"
      description="Digitized ITSD Equipment Borrower Slip preserving all original paper-form fields, PAR details, and release signatures."
      size="lg"
      icon={
        <span className="confirm-icon confirm-icon--default" aria-hidden="true">
          <PackageCheck size={19} strokeWidth={2} />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selectedUnit || selectedUnit.status !== 'Available'}
          >
            Sign slip &amp; release equipment
          </Button>
        </>
      }
    >
      {requestedUnavailable && requestedUnit ? (
        <Callout tone="warning" title="Originally requested unit is currently unavailable">
          {requestedUnit.name} ({requestedUnit.tagNumber}) is currently marked{' '}
          <strong>{requestedUnit.status}</strong>. Select an available substitute unit below;
          unavailable equipment cannot be released.
        </Callout>
      ) : null}

      {availableEquipment.length === 0 ? (
        <Callout tone="warning" title="No equipment units available for release">
          All inventory units are currently Borrowed, Under Repair, Unavailable, or Retired. Process
          a return or update inventory before releasing equipment.
        </Callout>
      ) : null}

      <p className="form-section-title">1. Borrower &amp; Formal Letter Information</p>
      <div className="decision-summary">
        <div className="decision-summary__row">
          <span>Ticket / Formal Letter Ref</span>
          <strong>{request.ticketNumber} · {request.formalLetterRef ?? request.ibrNumber}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Borrower Name</span>
          <strong>{request.requesterName}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Office</span>
          <strong>{request.officeName} ({request.officeCode})</strong>
        </div>
        <div className="decision-summary__row">
          <span>Slip Date</span>
          <strong>{formatDate(NOW)}</strong>
        </div>
      </div>

      <p className="form-section-title">2. Equipment &amp; PAR Accountability Details</p>
      <SelectField
        label="Select available equipment unit to issue"
        required
        value={equipmentId}
        error={error && !selectedUnit ? error : undefined}
        onChange={(event) => {
          setEquipmentId(event.target.value)
          setError('')
        }}
      >
        <option value="">Choose an available unit…</option>
        {availableEquipment.map((item) => (
          <option key={item.id} value={item.id}>
            {item.tagNumber} — {item.name} ({item.category} · {item.parNumber})
          </option>
        ))}
      </SelectField>

      {selectedUnit ? (
        <div className="decision-summary">
          <div className="decision-summary__row">
            <span>Equipment Type / Category</span>
            <strong>{selectedUnit.category}</strong>
          </div>
          <div className="decision-summary__row">
            <span>Tag Number / Serial Number</span>
            <strong>{selectedUnit.tagNumber} · {selectedUnit.serialNumber}</strong>
          </div>
          <div className="decision-summary__row">
            <span>Brand &amp; Model</span>
            <strong>{selectedUnit.brand} {selectedUnit.model}</strong>
          </div>
          <div className="decision-summary__row">
            <span>PAR Number / PAR Assigned To</span>
            <strong>{selectedUnit.parNumber} · {selectedUnit.parAssignedTo}</strong>
          </div>
          <div className="decision-summary__row">
            <span>Property Amount</span>
            <strong>{peso(selectedUnit.amount)}</strong>
          </div>
        </div>
      ) : null}

      <p className="form-section-title">3. Activity, Approval &amp; Release Sign-Off</p>
      <div className="form-grid">
        <TextField
          label="Activity"
          required
          value={activity}
          onChange={(event) => setActivity(event.target.value)}
        />
        <TextField
          label="Purpose"
          required
          value={purpose}
          onChange={(event) => setPurpose(event.target.value)}
        />
        <TextField
          label="Recommended Approval"
          required
          value={recommendedApproval}
          onChange={(event) => setRecommendedApproval(event.target.value)}
        />
        <TextField
          label="Expected Return Date"
          required
          type="date"
          value={expectedReturn}
          onChange={(event) => setExpectedReturn(event.target.value)}
        />
        <TextField
          label="Borrowed Signature (Borrower full name)"
          required
          containerClassName="form-grid__full"
          value={borrowedSignature}
          error={error && selectedUnit ? error : undefined}
          onChange={(event) => {
            setBorrowedSignature(event.target.value)
            setError('')
          }}
          placeholder="Printed name / signature confirmation of receiving borrower"
        />
        <TextareaField
          label="Release remarks & accessories checklist"
          rows={2}
          containerClassName="form-grid__full"
          value={remarks}
          onChange={(event) => setRemarks(event.target.value)}
          placeholder="e.g., Released with power adapter, HDMI cable, carrying bag…"
        />
      </div>
    </Modal>
  )
}
