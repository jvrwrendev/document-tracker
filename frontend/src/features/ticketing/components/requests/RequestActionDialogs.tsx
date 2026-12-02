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
      description: `${request.ticketNumber} approved.`,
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
      title="Approve Request"
      description="This decision is logged in the ticket history."
      confirmLabel="Approve"
      tone="success"
      size="md"
    >
      <RequestSummaryBlock request={request} />
      <TextareaField
        label="Remarks"
        rows={3}
        value={remarks}
        onChange={(event) => setRemarks(event.target.value)}
        placeholder="Optional notes for the office or technician…"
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
      setError('Enter a reason for rejection.')
      return
    }
    rejectRequest(request.id, reason)
    pushToast({
      title: 'Request rejected',
      description: `${request.ticketNumber} rejected.`,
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
      title="Reject Request"
      description="The recorded reason will be visible to the requesting office."
      confirmLabel="Reject"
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
        placeholder="State why this request cannot be approved…"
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
      setError('Enter a reason for cancellation.')
      return
    }
    cancelRequest(request.id, reason)
    pushToast({
      title: 'Request cancelled',
      description: `${request.ticketNumber} cancelled.`,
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
      title="Cancel Request"
      description="Closes the ticket and releases any linked equipment."
      confirmLabel="Cancel Request"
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
        placeholder="e.g., Withdrawn by office, duplicate entry…"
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
      setError('Enter a remark before saving.')
      return
    }
    addAdminRemark(request.id, remark)
    pushToast({
      title: 'Remark saved',
      description: `Added to ${request.ticketNumber}.`,
      variant: 'success',
    })
    onClose()
  }

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Add Remark"
      description={`Add a note to ${request.ticketNumber}.`}
      confirmLabel="Save Remark"
      size="md"
    >
      <RequestSummaryBlock request={request} />
      <TextareaField
        label="Remark"
        required
        rows={4}
        value={remark}
        error={error}
        onChange={(event) => {
          setRemark(event.target.value)
          if (event.target.value.trim()) setError('')
        }}
        placeholder="Add follow-up notes or instructions…"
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
      description: `${request.ticketNumber} set to ${priority}.`,
      variant: 'success',
    })
    onClose()
  }

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Change Priority"
      description={`Set priority for ${request.ticketNumber}.`}
      confirmLabel="Save"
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
