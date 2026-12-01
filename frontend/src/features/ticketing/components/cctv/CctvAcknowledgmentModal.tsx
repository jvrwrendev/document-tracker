import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime } from '../../data/format'
import { getTechnician } from '../../data/mockData'
import type { ServiceRequest } from '../../data/types'
import { Button } from '../ui/Button'
import { Callout } from '../ui/Callout'
import { TextareaField, TextField } from '../ui/Fields'
import { Modal } from '../ui/Modal'

export function CctvAcknowledgmentModal({
  request,
  open,
  onClose,
}: {
  request: ServiceRequest | null
  open: boolean
  onClose: () => void
}) {
  const { completeCctvAcknowledgment } = useAppData()
  const { pushToast } = useToast()

  const [acknowledgedBy, setAcknowledgedBy] = useState('')
  const [sessionNotes, setSessionNotes] = useState('')
  const [verificationRemarks, setVerificationRemarks] = useState('')
  const [checkSigned, setCheckSigned] = useState(false)
  const [checkPrivacy, setCheckPrivacy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open || !request) return
    setAcknowledgedBy(request.requesterName)
    setSessionNotes('')
    setVerificationRemarks('')
    setCheckSigned(false)
    setCheckPrivacy(false)
    setError('')
  }, [open, request])

  if (!request) return null

  const custodian = getTechnician(request.assignedTechnicianId)
  const ready = checkSigned && checkPrivacy && acknowledgedBy.trim().length > 0 && sessionNotes.trim().length > 0

  function handleConfirm() {
    if (!request) return
    if (!acknowledgedBy.trim()) {
      setError('Enter the name of the client representative who signed the acknowledgment.')
      return
    }
    if (!sessionNotes.trim()) {
      setError('Record brief onsite review session notes.')
      return
    }
    if (!checkSigned || !checkPrivacy) {
      setError('Confirm both acknowledgment and privacy verification checks before closing.')
      return
    }
    completeCctvAcknowledgment(request.id, {
      acknowledgedBy,
      sessionNotes,
      verificationRemarks,
    })
    pushToast({
      title: 'CCTV review verified and closed',
      description: `Client acknowledgment for ${request.ticketNumber} has been verified and recorded.`,
      variant: 'success',
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record & verify client acknowledgment"
      description={`A CCTV review request cannot be closed until the client signs the completion acknowledgment and ITSD verifies it.`}
      size="lg"
      icon={
        <span className="confirm-icon confirm-icon--success" aria-hidden="true">
          <ShieldCheck size={20} strokeWidth={2} />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={!ready}>
            Verify acknowledgment &amp; close
          </Button>
        </>
      }
    >
      <div className="decision-summary">
        <div className="decision-summary__row">
          <span>Ticket</span>
          <strong>{request.ticketNumber}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Camera &amp; location</span>
          <strong>{request.cameraId ?? '—'} · {request.cctvLocation ?? '—'}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Assigned custodian</span>
          <strong>{custodian?.name ?? 'Assigned ITSD personnel'}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Scheduled session</span>
          <strong>{request.scheduledAt ? formatDateTime(request.scheduledAt) : '—'}</strong>
        </div>
      </div>

      <Callout tone="privacy" title="Data privacy compliance">
        Confirm that footage review followed City Government of Valencia data privacy protocols
        with no unauthorized recording or external distribution.
      </Callout>

      <TextField
        label="Client acknowledgment signatory (Full name)"
        required
        data-autofocus="true"
        value={acknowledgedBy}
        onChange={(event) => {
          setAcknowledgedBy(event.target.value)
          setError('')
        }}
        placeholder="Full name of authorized office representative"
      />

      <TextareaField
        label="Review session summary & findings"
        required
        rows={3}
        value={sessionNotes}
        onChange={(event) => {
          setSessionNotes(event.target.value)
          setError('')
        }}
        placeholder="Document cameras reviewed, time window inspected, and outcome of the onsite viewing…"
      />

      <div>
        <p className="field__label">
          Administrative verification checks <span className="field__required">*</span>
        </p>
        <div className="checklist">
          <label className="checklist__item">
            <input
              type="checkbox"
              checked={checkSigned}
              onChange={(event) => {
                setCheckSigned(event.target.checked)
                setError('')
              }}
            />
            <span>Client signed the physical/official CCTV Review Completion Acknowledgment form.</span>
          </label>
          <label className="checklist__item">
            <input
              type="checkbox"
              checked={checkPrivacy}
              onChange={(event) => {
                setCheckPrivacy(event.target.checked)
                setError('')
              }}
            />
            <span>Privacy safeguards were observed and no unauthorized footage copies were released.</span>
          </label>
        </div>
        {error ? <p className="field__message field__message--error">{error}</p> : null}
      </div>

      <TextareaField
        label="Administrative verification remarks"
        rows={2}
        value={verificationRemarks}
        onChange={(event) => setVerificationRemarks(event.target.value)}
        placeholder="Optional verification notes for the audit trail…"
      />
    </Modal>
  )
}
