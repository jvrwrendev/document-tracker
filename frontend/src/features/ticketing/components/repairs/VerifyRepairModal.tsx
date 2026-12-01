import { useEffect, useState } from 'react'
import { RotateCcw, ShieldCheck } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime } from '../../data/format'
import { getTechnician } from '../../data/mockData'
import type { ServiceRequest } from '../../data/types'
import { Button } from '../ui/Button'
import { Callout } from '../ui/Callout'
import { SelectField, TextareaField } from '../ui/Fields'
import { Modal } from '../ui/Modal'

export function VerifyRepairModal({
  request,
  open,
  onClose,
}: {
  request: ServiceRequest | null
  open: boolean
  onClose: () => void
}) {
  const { state, verifyAndCloseRepair, returnRepairForRework } = useAppData()
  const { pushToast } = useToast()

  const [mode, setMode] = useState<'verify' | 'rework'>('verify')
  const [checkTested, setCheckTested] = useState(false)
  const [checkParts, setCheckParts] = useState(false)
  const [checkTurnover, setCheckTurnover] = useState(false)
  const [equipmentCondition, setEquipmentCondition] = useState('Good')
  const [verificationRemarks, setVerificationRemarks] = useState('')
  const [reworkReason, setReworkReason] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open || !request) return
    setMode('verify')
    setCheckTested(false)
    setCheckParts(false)
    setCheckTurnover(false)
    setEquipmentCondition('Good')
    setVerificationRemarks('')
    setReworkReason('')
    setError('')
  }, [open, request])

  if (!request) return null

  const technician = getTechnician(request.assignedTechnicianId)
  const linkedEquipment = request.equipmentId
    ? state.equipment.find((item) => item.id === request.equipmentId)
    : undefined
  const allChecked = checkTested && checkParts && checkTurnover

  function handleVerify() {
    if (!request) return
    if (!allChecked) {
      setError('Complete all three administrative verification checks before closing this repair.')
      return
    }
    verifyAndCloseRepair(request.id, {
      verificationRemarks:
        verificationRemarks.trim() ||
        'Technician completion report verified and unit cleared for release.',
      equipmentCondition,
    })
    pushToast({
      title: 'Repair verified and closed',
      description: `${request.ticketNumber} is now Completed.${linkedEquipment ? ` ${linkedEquipment.tagNumber} returned to Available.` : ''}`,
      variant: 'success',
    })
    onClose()
  }

  function handleRework() {
    if (!request) return
    if (!reworkReason.trim()) {
      setError('Specify what needs to be reworked before returning to the technician.')
      return
    }
    returnRepairForRework(request.id, reworkReason)
    pushToast({
      title: 'Returned for rework',
      description: `${request.ticketNumber} was sent back to In Progress for further servicing.`,
      variant: 'info',
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'verify' ? 'Verify repair completion report' : 'Return repair for rework'}
      description={
        mode === 'verify'
          ? 'Review the technician report and confirm operational readiness before closing this hardware repair.'
          : 'Send this repair back to In Progress with clear instructions for the assigned technician.'
      }
      size="lg"
      icon={
        <span
          className={`confirm-icon ${mode === 'verify' ? 'confirm-icon--success' : 'confirm-icon--warning'}`}
          aria-hidden="true"
        >
          {mode === 'verify' ? (
            <ShieldCheck size={20} strokeWidth={2} />
          ) : (
            <RotateCcw size={19} strokeWidth={2} />
          )}
        </span>
      }
      footer={
        mode === 'verify' ? (
          <>
            <Button
              variant="danger-outline"
              icon={RotateCcw}
              onClick={() => {
                setMode('rework')
                setError('')
              }}
            >
              Return for rework
            </Button>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleVerify} disabled={!allChecked}>
              Verify &amp; close repair
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setMode('verify')
                setError('')
              }}
            >
              Back to verification
            </Button>
            <Button variant="danger" onClick={handleRework}>
              Confirm return for rework
            </Button>
          </>
        )
      }
    >
      <div className="decision-summary">
        <div className="decision-summary__row">
          <span>Repair ticket</span>
          <strong>{request.ticketNumber} · {request.ibrNumber}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Requesting office</span>
          <strong>{request.officeName} ({request.requesterName})</strong>
        </div>
        <div className="decision-summary__row">
          <span>Equipment</span>
          <strong>{request.equipment ?? 'Hardware unit'}</strong>
        </div>
        <div className="decision-summary__row">
          <span>Assigned technician</span>
          <strong>{technician?.name ?? 'Assigned technician'}</strong>
        </div>
      </div>

      <div className="report-box">
        <div className="report-box__head">
          <span className="report-box__title">Technician completion report</span>
          <span className="report-box__meta">
            {request.reportSubmittedAt
              ? `Submitted ${formatDateTime(request.reportSubmittedAt)}`
              : 'Submitted for review'}
          </span>
        </div>
        <div>
          <p className="report-box__field-label">Diagnosis</p>
          <p className="report-box__field-value">{request.diagnosis || '—'}</p>
        </div>
        <div>
          <p className="report-box__field-label">Action performed / recommendation</p>
          <p className="report-box__field-value">{request.actionTaken || '—'}</p>
        </div>
        <div>
          <p className="report-box__field-label">Parts replaced</p>
          <p className="report-box__field-value">{request.partsReplaced || 'None'}</p>
        </div>
        {request.technicianFeedback ? (
          <div>
            <p className="report-box__field-label">Technician feedback</p>
            <p className="report-box__field-value">{request.technicianFeedback}</p>
          </div>
        ) : null}
      </div>

      {mode === 'verify' ? (
        <>
          <div>
            <p className="field__label">
              Administrative verification checklist <span className="field__required">*</span>
            </p>
            <div className="checklist">
              <label className="checklist__item">
                <input
                  type="checkbox"
                  checked={checkTested}
                  onChange={(event) => {
                    setCheckTested(event.target.checked)
                    setError('')
                  }}
                />
                <span>Diagnosis and actions performed are complete and address the reported issue.</span>
              </label>
              <label className="checklist__item">
                <input
                  type="checkbox"
                  checked={checkParts}
                  onChange={(event) => {
                    setCheckParts(event.target.checked)
                    setError('')
                  }}
                />
                <span>Replaced parts, power cord ({request.powerCord ?? 'N/A'}), and accessories are accounted for.</span>
              </label>
              <label className="checklist__item">
                <input
                  type="checkbox"
                  checked={checkTurnover}
                  onChange={(event) => {
                    setCheckTurnover(event.target.checked)
                    setError('')
                  }}
                />
                <span>Equipment passed administrative verification and is ready for release to {request.officeCode}.</span>
              </label>
            </div>
            {error ? <p className="field__message field__message--error">{error}</p> : null}
          </div>

          {linkedEquipment ? (
            <SelectField
              label={`Post-repair inventory condition (${linkedEquipment.tagNumber})`}
              value={equipmentCondition}
              onChange={(event) => setEquipmentCondition(event.target.value)}
              hint="Closing this repair automatically updates this unit's inventory status back to Available."
            >
              <option value="Excellent">Excellent</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </SelectField>
          ) : null}

          <TextareaField
            label="Verification remarks"
            rows={3}
            value={verificationRemarks}
            onChange={(event) => setVerificationRemarks(event.target.value)}
            placeholder="Optional sign-off notes recorded in the request history and audit log…"
          />
        </>
      ) : (
        <>
          <Callout tone="warning" title="Reopening repair work">
            Returning this repair sets its status back to <strong>In Progress</strong> so the
            technician can resolve remaining issues and resubmit an updated report.
          </Callout>
          <TextareaField
            label="Reason for rework"
            required
            rows={4}
            data-autofocus="true"
            value={reworkReason}
            error={error}
            onChange={(event) => {
              setReworkReason(event.target.value)
              setError('')
            }}
            placeholder="Explain what failed verification or requires additional servicing…"
          />
        </>
      )}
    </Modal>
  )
}
