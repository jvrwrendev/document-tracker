import { useEffect, useState } from 'react'
import { Undo2 } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import { daysOverdue, formatDate, isOverdue } from '../../data/format'
import type { Equipment, EquipmentLoan, ServiceRequest } from '../../data/types'
import { Button } from '../ui/Button'
import { Callout } from '../ui/Callout'
import { SelectField, TextareaField, TextField } from '../ui/Fields'
import { Modal } from '../ui/Modal'

export function ReturnEquipmentModal({
  loan,
  request,
  equipment,
  open,
  onClose,
}: {
  loan?: EquipmentLoan | null
  request?: ServiceRequest | null
  equipment?: Equipment | null
  open: boolean
  onClose: () => void
}) {
  const { processEquipmentReturn } = useAppData()
  const { pushToast } = useToast()

  const [returnDate, setReturnDate] = useState('2026-12-01')
  const [returnedSignature, setReturnedSignature] = useState('')
  const [condition, setCondition] = useState('Good — complete accessories')
  const [damaged, setDamaged] = useState(false)
  const [verificationRemarks, setVerificationRemarks] = useState('')
  const [checkVerified, setCheckVerified] = useState(false)
  const [error, setError] = useState('')

  const borrowerName = loan?.borrowerName ?? request?.requesterName ?? ''
  const dueAt = loan?.dueAt ?? request?.expectedReturn

  useEffect(() => {
    if (!open) return
    setReturnDate('2026-12-01')
    setReturnedSignature(borrowerName)
    setCondition('Good — complete accessories')
    setDamaged(false)
    setVerificationRemarks('')
    setCheckVerified(false)
    setError('')
  }, [open, borrowerName])

  if (!loan && !request) return null

  const late = Boolean(dueAt && isOverdue(dueAt))
  const lateDays = dueAt ? daysOverdue(dueAt) : 0

  function handleConfirm() {
    if (!returnedSignature.trim()) {
      setError('Client return acknowledgment signature (name) is required.')
      return
    }
    if (!checkVerified) {
      setError('Confirm physical inspection and verification before closing this transaction.')
      return
    }
    processEquipmentReturn({
      loanId: loan?.id,
      requestId: request?.id,
      returnDate,
      returnedSignature,
      returnCondition: condition,
      damaged,
      verificationRemarks,
    })
    pushToast({
      title: 'Equipment return verified',
      description: `${equipment?.tagNumber ?? request?.ticketNumber ?? 'Equipment'} marked ${
        damaged ? 'Under Repair' : 'Available'
      } and borrowing transaction closed.`,
      variant: 'success',
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Process Equipment Return & Verification"
      description="Record return acknowledgment signature, inspect physical condition, and close the borrowing transaction."
      size="lg"
      icon={
        <span className="confirm-icon confirm-icon--success" aria-hidden="true">
          <Undo2 size={19} strokeWidth={2} />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={!checkVerified || !returnedSignature.trim()}>
            Verify return &amp; close
          </Button>
        </>
      }
    >
      {late ? (
        <Callout tone="warning" title={`Overdue return (${lateDays} ${lateDays === 1 ? 'day' : 'days'} past due)`}>
          Committed return date was {formatDate(dueAt!)}. Overdue return details will be preserved
          in the borrowing history and audit trail.
        </Callout>
      ) : null}

      <div className="decision-summary">
        <div className="decision-summary__row">
          <span>Equipment</span>
          <strong>
            {equipment ? `${equipment.name} · ${equipment.tagNumber}` : request?.equipment ?? 'ITSD unit'}
          </strong>
        </div>
        {equipment ? (
          <div className="decision-summary__row">
            <span>PAR Number / Serial</span>
            <strong>{equipment.parNumber} · {equipment.serialNumber}</strong>
          </div>
        ) : null}
        <div className="decision-summary__row">
          <span>Borrower</span>
          <strong>{borrowerName} ({loan?.officeCode ?? request?.officeCode})</strong>
        </div>
        <div className="decision-summary__row">
          <span>Released / Expected return</span>
          <strong>
            {loan?.releasedAt ? formatDate(loan.releasedAt) : request?.releasedAt ? formatDate(request.releasedAt) : '—'}{' '}
            → {dueAt ? formatDate(dueAt) : '—'}
          </strong>
        </div>
      </div>

      <div className="form-grid">
        <TextField
          label="Actual Return Date"
          required
          type="date"
          value={returnDate}
          onChange={(event) => setReturnDate(event.target.value)}
        />
        <TextField
          label="Returned Signature (Client full name)"
          required
          data-autofocus="true"
          value={returnedSignature}
          onChange={(event) => {
            setReturnedSignature(event.target.value)
            setError('')
          }}
        />
        <SelectField
          label="Return Condition Assessment"
          className="form-grid__full"
          value={condition}
          onChange={(event) => {
            const val = event.target.value
            setCondition(val)
            setDamaged(val.toLowerCase().includes('damaged'))
          }}
        >
          <option value="Excellent — like new, complete accessories">
            Excellent — like new, complete accessories
          </option>
          <option value="Good — complete accessories">
            Good — complete accessories
          </option>
          <option value="Fair — minor wear, functional">
            Fair — minor wear, functional
          </option>
          <option value="Damaged — requires ITSD repair before reuse">
            Damaged — requires ITSD repair before reuse
          </option>
        </SelectField>
      </div>

      <div className="checklist">
        <label className="checklist__item">
          <input
            type="checkbox"
            checked={checkVerified}
            onChange={(event) => {
              setCheckVerified(event.target.checked)
              setError('')
            }}
          />
          <span>
            I have physically inspected the returned unit, verified tag/serial numbers, and confirmed
            the client signed the Borrower Slip return acknowledgment.
          </span>
        </label>
      </div>
      {error ? <p className="field__message field__message--error">{error}</p> : null}

      <TextareaField
        label="Administrative verification remarks"
        rows={2}
        value={verificationRemarks}
        onChange={(event) => setVerificationRemarks(event.target.value)}
        placeholder="Document missing accessories, overdue justification, or damage observations…"
      />
    </Modal>
  )
}
