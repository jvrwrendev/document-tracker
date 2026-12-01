import { useEffect, useState } from 'react'
import { Wrench } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import { getTechnician } from '../../data/mockData'
import type { ServiceRequest } from '../../data/types'
import { Button } from '../ui/Button'
import { Callout } from '../ui/Callout'
import { TextareaField, TextField } from '../ui/Fields'
import { Modal } from '../ui/Modal'

export function CompletionReportModal({
  request,
  open,
  onClose,
}: {
  request: ServiceRequest | null
  open: boolean
  onClose: () => void
}) {
  const { submitCompletionReport } = useAppData()
  const { pushToast } = useToast()

  const [diagnosis, setDiagnosis] = useState('')
  const [actionTaken, setActionTaken] = useState('')
  const [partsReplaced, setPartsReplaced] = useState('')
  const [technicianFeedback, setTechnicianFeedback] = useState('')
  const [errors, setErrors] = useState<{ diagnosis?: string; actionTaken?: string }>({})

  useEffect(() => {
    if (!open || !request) return
    setDiagnosis(request.diagnosis ?? '')
    setActionTaken(request.actionTaken ?? '')
    setPartsReplaced(request.partsReplaced ?? '')
    setTechnicianFeedback(request.technicianFeedback ?? '')
    setErrors({})
  }, [open, request])

  if (!request) return null

  const technician = getTechnician(request.assignedTechnicianId)

  function handleSubmit() {
    if (!request) return
    const nextErrors: { diagnosis?: string; actionTaken?: string } = {}
    if (!diagnosis.trim()) nextErrors.diagnosis = 'Hardware diagnosis is required.'
    if (!actionTaken.trim()) nextErrors.actionTaken = 'Actions performed / recommendations are required.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    submitCompletionReport(request.id, {
      diagnosis,
      actionTaken,
      partsReplaced,
      technicianFeedback,
    })
    pushToast({
      title: 'Completion report submitted',
      description: `${request.ticketNumber} moved to Awaiting Verification for administrative review.`,
      variant: 'success',
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record technician completion report"
      description="Enter the ICT personnel-only section from the completed hardware repair servicing."
      size="lg"
      icon={
        <span className="confirm-icon confirm-icon--default" aria-hidden="true">
          <Wrench size={19} strokeWidth={2} />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Submit for verification</Button>
        </>
      }
    >
      <div className="decision-summary">
        <div className="decision-summary__row">
          <span>Repair ticket</span>
          <strong>{request.ticketNumber} · {request.ibrNumber}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Equipment</span>
          <strong>{request.equipment ?? 'Hardware unit'}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Assigned technician</span>
          <strong>{technician?.name ?? 'Assigned technician'}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Power details</span>
          <strong>
            Cord: {request.powerCord ?? '—'} · Level: {request.powerLevel ?? '—'}
          </strong>
        </div>
      </div>

      <Callout tone="info" title="Administrative verification required before closure">
        Submitting this completion report transitions the repair to{' '}
        <strong>Awaiting Verification</strong>. The repair will only be marked Completed after an
        ITSD administrator verifies the report.
      </Callout>

      <TextareaField
        label="Diagnosis (ICT personnel-only)"
        required
        rows={3}
        data-autofocus="true"
        value={diagnosis}
        error={errors.diagnosis}
        onChange={(event) => {
          setDiagnosis(event.target.value)
          setErrors((prev) => ({ ...prev, diagnosis: undefined }))
        }}
        placeholder="Document root cause found during hardware inspection and testing…"
      />

      <TextareaField
        label="Action taken / recommendation"
        required
        rows={3}
        value={actionTaken}
        error={errors.actionTaken}
        onChange={(event) => {
          setActionTaken(event.target.value)
          setErrors((prev) => ({ ...prev, actionTaken: undefined }))
        }}
        placeholder="Summarize repair procedures performed, tests completed, and recommendations…"
      />

      <TextField
        label="Parts replaced"
        value={partsReplaced}
        onChange={(event) => setPartsReplaced(event.target.value)}
        placeholder="e.g., 450W ATX PSU (1 pc), or leave blank if none"
        hint="List exact replacement components used, or leave blank for non-parts servicing."
      />

      <TextareaField
        label="Technician feedback & post-repair notes"
        rows={2}
        value={technicianFeedback}
        onChange={(event) => setTechnicianFeedback(event.target.value)}
        placeholder="Burn-in test results, preventive care advice, or notes for the office…"
      />
    </Modal>
  )
}
