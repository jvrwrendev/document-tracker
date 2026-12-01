import { useEffect, useMemo, useState } from 'react'
import { CalendarClock } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import type { ServiceRequest } from '../../data/types'
import { Button } from '../ui/Button'
import { Callout } from '../ui/Callout'
import { SelectField, TextareaField, TextField } from '../ui/Fields'
import { Modal } from '../ui/Modal'

export function ScheduleCctvModal({
  request,
  open,
  onClose,
}: {
  request: ServiceRequest | null
  open: boolean
  onClose: () => void
}) {
  const { state, scheduleCctvReview } = useAppData()
  const { pushToast } = useToast()

  const activeCustodians = useMemo(
    () =>
      state.technicians
        .filter((tech) => tech.active && tech.availability !== 'On Leave')
        .sort((a, b) => {
          const aCctv = a.specialization.some((s) => s.toLowerCase().includes('cctv') || s.toLowerCase().includes('surveillance')) ? 0 : 1
          const bCctv = b.specialization.some((s) => s.toLowerCase().includes('cctv') || s.toLowerCase().includes('surveillance')) ? 0 : 1
          return aCctv - bCctv
        }),
    [state.technicians],
  )

  const [dateTime, setDateTime] = useState('2026-12-03T10:00')
  const [technicianId, setTechnicianId] = useState('')
  const [cameraId, setCameraId] = useState('')
  const [location, setLocation] = useState('')
  const [remarks, setRemarks] = useState('')
  const [error, setError] = useState('')

  const isReschedule = Boolean(request?.scheduledAt)

  useEffect(() => {
    if (!open || !request) return
    const baseIso = request.scheduledAt ?? request.preferredSchedule ?? '2026-12-03T10:00:00+08:00'
    setDateTime(baseIso.slice(0, 16))
    setTechnicianId(request.assignedTechnicianId ?? activeCustodians[0]?.id ?? '')
    setCameraId(request.cameraId ?? '')
    setLocation(request.cctvLocation ?? '')
    setRemarks('')
    setError('')
  }, [open, request, activeCustodians])

  if (!request) return null

  function handleConfirm() {
    if (!request) return
    if (!dateTime) {
      setError('Select a review date and time.')
      return
    }
    if (!technicianId) {
      setError('Assign authorized ITSD personnel for the CCTV review.')
      return
    }
    if (isReschedule && !remarks.trim()) {
      setError('Provide a reason for rescheduling so it is captured in the audit trail.')
      return
    }
    const tech = state.technicians.find((t) => t.id === technicianId)
    scheduleCctvReview(request.id, {
      scheduledAt: `${dateTime}:00+08:00`,
      technicianId,
      cameraId,
      cctvLocation: location,
      remarks,
    })
    pushToast({
      title: isReschedule ? 'CCTV review rescheduled' : 'CCTV review scheduled',
      description: `${request.ticketNumber} assigned to ${tech?.name ?? 'ITSD custodian'}. Logged in audit trail.`,
      variant: 'success',
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isReschedule ? 'Reschedule CCTV review' : 'Schedule CCTV review'}
      description={`Confirm the onsite viewing schedule and assign authorized ITSD personnel for ${request.ticketNumber}.`}
      size="md"
      icon={
        <span className="confirm-icon confirm-icon--default" aria-hidden="true">
          <CalendarClock size={19} strokeWidth={2} />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleConfirm}>
            {isReschedule ? 'Save schedule change' : 'Confirm schedule'}
          </Button>
        </>
      }
    >
      <Callout tone="privacy" title="Onsite supervised viewing only">
        CCTV footage must only be viewed inside the ITSD control station with authorized personnel
        present. Public downloads or unauthorized footage sharing are disabled by policy.
      </Callout>

      <div className="decision-summary">
        <div className="decision-summary__row">
          <span>Ticket</span>
          <strong>{request.ticketNumber} · {request.ibrNumber}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Requester &amp; office</span>
          <strong>{request.requesterName} ({request.officeCode})</strong>
        </div>
        <div className="decision-summary__row">
          <span>Incident date / time</span>
          <strong>{request.incidentDate ?? '—'} · {request.incidentTime ?? '—'}</strong>
        </div>
      </div>

      <div className="form-grid">
        <TextField
          label="Review schedule (date & time)"
          required
          type="datetime-local"
          value={dateTime}
          onChange={(event) => {
            setDateTime(event.target.value)
            setError('')
          }}
        />
        <SelectField
          label="Assigned ITSD personnel"
          required
          value={technicianId}
          onChange={(event) => {
            setTechnicianId(event.target.value)
            setError('')
          }}
        >
          {activeCustodians.map((tech) => (
            <option key={tech.id} value={tech.id}>
              {tech.name} — {tech.position}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Camera identification"
          value={cameraId}
          onChange={(event) => setCameraId(event.target.value)}
          placeholder="e.g., CAM-08"
        />
        <TextField
          label="CCTV location"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="e.g., Civil Registry Counter, Ground Floor"
        />
      </div>

      <TextareaField
        label={isReschedule ? 'Reason for rescheduling' : 'Administrative remarks'}
        required={isReschedule}
        rows={3}
        value={remarks}
        error={error}
        onChange={(event) => {
          setRemarks(event.target.value)
          setError('')
        }}
        placeholder={
          isReschedule
            ? 'Explain why the review schedule or assigned custodian was changed…'
            : 'Optional instructions for the client representative or ITSD custodian…'
        }
      />
    </Modal>
  )
}
