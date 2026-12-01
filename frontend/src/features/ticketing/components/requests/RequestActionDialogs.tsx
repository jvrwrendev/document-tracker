import { useEffect, useState } from 'react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import { PRIORITIES, type Priority, type ServiceRequest } from '../../data/types'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { SelectField, TextareaField } from '../ui/Fields'

export function RequestSummaryBlock({ request }: { request: ServiceRequest }) {
  return (
    <div className="decision-summary">
      <div className="decision-summary__row">
        <span>Ticket</span>
        <strong>{request.ticketNumber}</strong>
      </div>
      <div className="decision-summary__row">
        <span>Requester</span>
        <strong>{request.requesterName}</strong>
      </div>
      <div className="decision-summary__row">
        <span>Service type</span>
        <strong>{request.type}</strong>
      </div>
      <div className="decision-summary__row">
        <span>Office</span>
        <strong>{request.officeName}</strong>
      </div>
      {request.equipment ? (
        <div className="decision-summary__row">
          <span>Equipment</span>
          <strong>{request.equipment}</strong>
        </div>
      ) : null}
    </div>
  )
}

export function ApproveRequestDialog({
  request,
  open,
  onClose,
  onCompleted,
}: {
  request: ServiceRequest | null
  open: boolean
  onClose: () => void
  onCompleted?: () => void
}) {
  const { approveRequest } = useAppData()
  const { pushToast } = useToast()
  const [remarks, setRemarks] = useState('')

  useEffect(() => {
    if (open) setRemarks('')
  }, [open, request?.id])

  if (!request) return null

  function handleConfirm() {
    if (!request) return
    approveRequest(request.id, remarks)
    pushToast({
      title: 'Request approved',
      description: `${request.ticketNumber} is now approved. Recorded in request history and audit log.`,
      variant: 'success',
    })
    onClose()
    onCompleted?.()
  }

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Approve service request"
      description="This decision will be recorded in the request history and audit trail."
      confirmLabel="Approve request"
      tone="success"
      size="md"
    >
      <RequestSummaryBlock request={request} />
      <TextareaField
        label="Administrative remarks"
        rows={3}
        value={remarks}
        onChange={(event) => setRemarks(event.target.value)}
        placeholder="Add instructions or context for the requesting office or assigned technician…"
        hint="Optional. Remarks are recorded in the request history."
      />
    </ConfirmDialog>
  )
}

export function RejectRequestDialog({
  request,
  open,
  onClose,
  onCompleted,
}: {
  request: ServiceRequest | null
  open: boolean
  onClose: () => void
  onCompleted?: () => void
}) {
  const { rejectRequest } = useAppData()
  const { pushToast } = useToast()
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setReason('')
      setError('')
    }
  }, [open, request?.id])

  if (!request) return null

  function handleConfirm() {
    if (!request) return
    if (!reason.trim()) {
      setError('A rejection reason is required before this request can be rejected.')
      return
    }
    rejectRequest(request.id, reason)
    pushToast({
      title: 'Request rejected',
      description: `The rejection reason for ${request.ticketNumber} has been logged.`,
      variant: 'info',
    })
    onClose()
    onCompleted?.()
  }

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Reject service request"
      description="The requesting office will see the recorded reason. Rejection cannot be undone."
      confirmLabel="Reject request"
      tone="danger"
      size="md"
    >
      <RequestSummaryBlock request={request} />
      <TextareaField
        label="Rejection reason"
        required
        rows={4}
        value={reason}
        error={error}
        onChange={(event) => {
          setReason(event.target.value)
          if (event.target.value.trim()) setError('')
        }}
        placeholder="Explain why this request cannot be accommodated…"
        hint="Required by ITSD policy for every rejected request."
      />
    </ConfirmDialog>
  )
}

export function CancelRequestDialog({
  request,
  open,
  onClose,
  onCompleted,
}: {
  request: ServiceRequest | null
  open: boolean
  onClose: () => void
  onCompleted?: () => void
}) {
  const { cancelRequest } = useAppData()
  const { pushToast } = useToast()
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setReason('')
      setError('')
    }
  }, [open, request?.id])

  if (!request) return null

  function handleConfirm() {
    if (!request) return
    if (!reason.trim()) {
      setError('Provide a reason for cancelling this request.')
      return
    }
    cancelRequest(request.id, reason)
    pushToast({
      title: 'Request cancelled',
      description: `${request.ticketNumber} was cancelled and recorded in the audit log.`,
      variant: 'info',
    })
    onClose()
    onCompleted?.()
  }

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Cancel service request"
      description="Cancelling closes the ticket without completion and releases any linked repair equipment status."
      confirmLabel="Cancel request"
      tone="danger"
      size="md"
    >
      <RequestSummaryBlock request={request} />
      <TextareaField
        label="Cancellation reason"
        required
        rows={3}
        value={reason}
        error={error}
        onChange={(event) => {
          setReason(event.target.value)
          if (event.target.value.trim()) setError('')
        }}
        placeholder="e.g., Withdrawn by requesting office, unit replaced, duplicate entry…"
      />
    </ConfirmDialog>
  )
}

export function AddRemarkDialog({
  request,
  open,
  onClose,
}: {
  request: ServiceRequest | null
  open: boolean
  onClose: () => void
}) {
  const { addAdminRemark } = useAppData()
  const { pushToast } = useToast()
  const [remark, setRemark] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setRemark('')
      setError('')
    }
  }, [open, request?.id])

  if (!request) return null

  function handleConfirm() {
    if (!request) return
    if (!remark.trim()) {
      setError('Enter an administrative remark before saving.')
      return
    }
    addAdminRemark(request.id, remark)
    pushToast({
      title: 'Administrative remark saved',
      description: `Remark added to ${request.ticketNumber} and recorded in the audit log.`,
      variant: 'success',
    })
    onClose()
  }

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Add administrative remark"
      description={`Record an official note on ${request.ticketNumber}. Previous remarks remain preserved in the request history.`}
      confirmLabel="Save remark"
      size="md"
    >
      <RequestSummaryBlock request={request} />
      <TextareaField
        label="Administrative remark"
        required
        rows={4}
        value={remark}
        error={error}
        onChange={(event) => {
          setRemark(event.target.value)
          if (event.target.value.trim()) setError('')
        }}
        placeholder="Document coordination details, follow-up notes, or office instructions…"
      />
    </ConfirmDialog>
  )
}

export function UpdatePriorityDialog({
  request,
  open,
  onClose,
}: {
  request: ServiceRequest | null
  open: boolean
  onClose: () => void
}) {
  const { updateRequestPriority } = useAppData()
  const { pushToast } = useToast()
  const [priority, setPriority] = useState<Priority>('Medium')
  const [remarks, setRemarks] = useState('')

  useEffect(() => {
    if (open && request) {
      setPriority(request.priority)
      setRemarks('')
    }
  }, [open, request])

  if (!request) return null

  function handleConfirm() {
    if (!request) return
    if (priority === request.priority) {
      onClose()
      return
    }
    updateRequestPriority(request.id, priority, remarks)
    pushToast({
      title: 'Priority updated',
      description: `${request.ticketNumber} priority changed to ${priority}.`,
      variant: 'success',
    })
    onClose()
  }

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Update request priority"
      description={`Adjust operational priority for ${request.ticketNumber}.`}
      confirmLabel="Update priority"
      confirmDisabled={priority === request.priority}
      size="sm"
    >
      <SelectField
        label="Priority level"
        value={priority}
        onChange={(event) => setPriority(event.target.value as Priority)}
      >
        {PRIORITIES.map((level) => (
          <option key={level} value={level}>
            {level}
          </option>
        ))}
      </SelectField>
      <TextareaField
        label="Reason for change"
        rows={3}
        value={remarks}
        onChange={(event) => setRemarks(event.target.value)}
        placeholder="Optional justification for escalating or lowering priority…"
      />
    </ConfirmDialog>
  )
}
