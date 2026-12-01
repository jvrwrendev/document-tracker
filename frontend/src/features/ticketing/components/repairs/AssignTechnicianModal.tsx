import { useEffect, useMemo, useState } from 'react'
import { UserPlus } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import { initialsOf } from '../../data/format'
import { getTechnicianWorkload } from '../../data/selectors'
import { PRIORITIES, type Priority, type ServiceRequest } from '../../data/types'
import { cx } from '../../lib/cx'
import { Avatar } from '../ui/Avatar'
import { AvailabilityBadge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Callout } from '../ui/Callout'
import { SelectField, TextareaField, TextField } from '../ui/Fields'
import { Modal } from '../ui/Modal'

export function AssignTechnicianModal({
  request,
  open,
  onClose,
}: {
  request: ServiceRequest | null
  open: boolean
  onClose: () => void
}) {
  const { state, assignTechnician } = useAppData()
  const { pushToast } = useToast()

  const workloadRows = useMemo(
    () =>
      getTechnicianWorkload(state.requests, state.technicians).filter(
        (row) => row.technician.active,
      ),
    [state.requests, state.technicians],
  )

  const [selectedTechId, setSelectedTechId] = useState('')
  const [priority, setPriority] = useState<Priority>('Medium')
  const [assignmentDate, setAssignmentDate] = useState('2026-12-01')
  const [remarks, setRemarks] = useState('')
  const [error, setError] = useState('')

  const isReassign = Boolean(request?.assignedTechnicianId)

  useEffect(() => {
    if (!open || !request) return
    setSelectedTechId(request.assignedTechnicianId ?? '')
    setPriority(request.priority)
    setAssignmentDate('2026-12-01')
    setRemarks('')
    setError('')
  }, [open, request])

  if (!request) return null

  const selectedRow = workloadRows.find((row) => row.technician.id === selectedTechId)
  const unchangedTech = Boolean(isReassign && selectedTechId === request.assignedTechnicianId)

  function handleConfirm() {
    if (!request) return
    if (!selectedTechId) {
      setError('Select an ITSD technician to assign to this repair.')
      return
    }
    if (isReassign && selectedTechId === request.assignedTechnicianId) {
      setError('Select a different technician to reassign this repair.')
      return
    }
    if (isReassign && !remarks.trim()) {
      setError('Reassignment remarks are required for the administrative audit trail.')
      return
    }
    const tech = state.technicians.find((t) => t.id === selectedTechId)
    assignTechnician(request.id, {
      technicianId: selectedTechId,
      priority,
      assignmentDate,
      remarks,
    })
    pushToast({
      title: isReassign ? 'Technician reassigned' : 'Technician assigned',
      description: `${tech?.name ?? 'Technician'} is now assigned to ${request.ticketNumber}. Logged in audit trail.`,
      variant: 'success',
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isReassign ? 'Reassign technician' : 'Assign technician'}
      description={
        isReassign
          ? `Transfer ${request.ticketNumber} to another ITSD technician. Reassignments are permanently recorded in the audit log.`
          : `Select an available ITSD technician for ${request.ticketNumber} based on specialization and current workload.`
      }
      size="lg"
      icon={
        <span className="confirm-icon confirm-icon--default" aria-hidden="true">
          <UserPlus size={19} strokeWidth={2} />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={!selectedTechId || unchangedTech}>
            {isReassign ? 'Confirm reassignment' : 'Assign technician'}
          </Button>
        </>
      }
    >
      <div className="decision-summary">
        <div className="decision-summary__row">
          <span>Repair ticket</span>
          <strong>{request.ticketNumber}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Equipment</span>
          <strong>{request.equipment ?? 'Hardware unit'}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Reported problem</span>
          <strong>{request.summary}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Requesting office</span>
          <strong>{request.officeName}</strong>
        </div>
      </div>

      <div>
        <p className="field__label">
          Select ITSD technician <span className="field__required">*</span>
        </p>
        <div className="tech-picker" role="radiogroup" aria-label="ITSD technicians">
          {workloadRows.map((row) => {
            const { technician, active, pending, inProgress, completed, utilization } = row
            const isCurrent = technician.id === request.assignedTechnicianId
            const isSelected = technician.id === selectedTechId
            const onLeave = technician.availability === 'On Leave'
            return (
              <button
                key={technician.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={onLeave}
                className={cx('tech-option', isSelected && 'is-selected')}
                onClick={() => {
                  setSelectedTechId(technician.id)
                  setError('')
                }}
              >
                <Avatar initials={initialsOf(technician.name)} size={36} tone={isSelected ? 'navy' : 'slate'} />
                <div className="tech-option__body">
                  <div className="tech-option__top">
                    <span className="tech-option__name">
                      {technician.name}
                      {isCurrent ? <span className="tech-option__current">Current</span> : null}
                    </span>
                    <AvailabilityBadge availability={technician.availability} />
                  </div>
                  <p className="tech-option__sub">{technician.position}</p>
                  <div className="tech-option__tags">
                    {technician.specialization.map((spec) => (
                      <span key={spec} className="tech-option__tag">
                        {spec}
                      </span>
                    ))}
                  </div>
                  <div className="tech-option__workload">
                    <div className="tech-bar" aria-hidden="true">
                      <div
                        className={cx(
                          'tech-bar__fill',
                          utilization >= 100 && 'is-full',
                          utilization >= 70 && utilization < 100 && 'is-high',
                        )}
                        style={{ width: `${utilization}%` }}
                      />
                    </div>
                    <span className="tech-option__workload-text">
                      {active}/{technician.capacity} active ({pending} queued · {inProgress} active · {completed} done)
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {selectedRow && selectedRow.utilization >= 80 ? (
        <Callout tone="warning" title="High technician workload">
          {selectedRow.technician.name} currently holds {selectedRow.active} of{' '}
          {selectedRow.technician.capacity} active tickets. Consider balancing workload if
          turnaround is urgent.
        </Callout>
      ) : null}

      <div className="form-grid">
        <SelectField
          label="Repair priority"
          value={priority}
          onChange={(event) => setPriority(event.target.value as Priority)}
        >
          {PRIORITIES.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Assignment date"
          type="date"
          value={assignmentDate}
          onChange={(event) => setAssignmentDate(event.target.value)}
        />
      </div>

      <TextareaField
        label={isReassign ? 'Reassignment reason / remarks' : 'Administrative remarks'}
        required={isReassign}
        rows={3}
        value={remarks}
        error={error}
        onChange={(event) => {
          setRemarks(event.target.value)
          setError('')
        }}
        placeholder={
          isReassign
            ? 'Explain why this repair is being reassigned to another technician…'
            : 'Optional handling instructions, urgency context, or office coordination notes…'
        }
      />
    </Modal>
  )
}
