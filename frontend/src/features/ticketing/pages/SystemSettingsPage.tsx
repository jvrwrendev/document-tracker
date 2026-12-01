import { useState } from 'react'
import { Bell, Building2, FileDigit, Plus, Save, Settings, Tag, X } from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { useToast } from '../context/ToastContext'
import type { SystemSettings } from '../data/types'
import { Button } from '../components/ui/Button'
import { Callout } from '../components/ui/Callout'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { TextField } from '../components/ui/Fields'
import { PageHeader } from '../components/ui/PageHeader'
import { Tabs } from '../components/ui/Tabs'

type SettingsTab = 'general' | 'numbering' | 'categories' | 'notifications'

export function SystemSettingsPage() {
  const { state, updateSettings } = useAppData()
  const { pushToast } = useToast()

  const [tab, setTab] = useState<SettingsTab>('general')
  const [draft, setDraft] = useState<SystemSettings>(state.settings)
  const [newEquipmentCategory, setNewEquipmentCategory] = useState('')
  const [confirmSave, setConfirmSave] = useState<{ section: string; summary: string } | null>(null)

  function handleSaveConfirmed() {
    if (!confirmSave) return
    updateSettings(draft, confirmSave.section, confirmSave.summary)
    pushToast({
      title: 'System settings saved',
      description: `${confirmSave.section} updated and recorded in the administrative audit log.`,
      variant: 'success',
    })
    setConfirmSave(null)
  }

  function addEquipmentCategory() {
    const clean = newEquipmentCategory.trim()
    if (!clean) return
    if (draft.equipmentCategories.some((c) => c.toLowerCase() === clean.toLowerCase())) return
    setDraft((prev) => ({
      ...prev,
      equipmentCategories: [...prev.equipmentCategories, clean],
    }))
    setNewEquipmentCategory('')
  }

  function removeEquipmentCategory(cat: string) {
    setDraft((prev) => ({
      ...prev,
      equipmentCategories: prev.equipmentCategories.filter((c) => c !== cat),
    }))
  }

  const yearSample = draft.documentNumbering.includeYear ? '2026-' : ''

  return (
    <div className="ops-page">
      <PageHeader
        eyebrow="Administration"
        title="System Settings"
        description="Configure organization information, document numbering formats, service and equipment categories, and administrative notification preferences."
      />

      <Callout tone="info" title="Audit-logged configuration management">
        Changes to system configurations require administrator confirmation and are permanently
        recorded in the Audit Logs module.
      </Callout>

      <Card>
        <div className="ops-toolbar" style={{ paddingBottom: 0 }}>
          <div className="ops-toolbar__tabs" style={{ borderBottom: 0 }}>
            <Tabs
              items={[
                { id: 'general', label: 'Organization & General' },
                { id: 'numbering', label: 'Document Numbering' },
                { id: 'categories', label: 'Categories & Statuses' },
                { id: 'notifications', label: 'Notification Preferences' },
              ]}
              activeId={tab}
              onChange={(id) => setTab(id as SettingsTab)}
              ariaLabel="System settings sections"
            />
          </div>
        </div>

        {tab === 'general' ? (
          <>
            <CardHeader
              title="General & organization information"
              subtitle="Displayed on official printable reports, Borrower Slips, and administrative footers."
              icon={<Building2 size={17} />}
            />
            <CardBody>
              <div className="form-grid">
                <TextField
                  label="System name"
                  value={draft.systemName}
                  onChange={(e) => setDraft({ ...draft, systemName: e.target.value })}
                />
                <TextField
                  label="Division name"
                  value={draft.divisionName}
                  onChange={(e) => setDraft({ ...draft, divisionName: e.target.value })}
                />
                <TextField
                  label="Organization / LGU name"
                  value={draft.organizationName}
                  onChange={(e) => setDraft({ ...draft, organizationName: e.target.value })}
                />
                <TextField
                  label="Official contact number"
                  value={draft.officialContact}
                  onChange={(e) => setDraft({ ...draft, officialContact: e.target.value })}
                />
                <TextField
                  label="Official support email"
                  type="email"
                  value={draft.officialEmail}
                  onChange={(e) => setDraft({ ...draft, officialEmail: e.target.value })}
                />
                <TextField
                  label="City Hall / Office address"
                  value={draft.organizationAddress}
                  onChange={(e) => setDraft({ ...draft, organizationAddress: e.target.value })}
                />
              </div>
              <div className="settings-footer">
                <Button
                  variant="secondary"
                  onClick={() => setDraft(state.settings)}
                >
                  Reset changes
                </Button>
                <Button
                  icon={Save}
                  onClick={() =>
                    setConfirmSave({
                      section: 'General & Organization Info',
                      summary: `${draft.systemName} · ${draft.officialEmail}`,
                    })
                  }
                >
                  Save general settings
                </Button>
              </div>
            </CardBody>
          </>
        ) : null}

        {tab === 'numbering' ? (
          <>
            <CardHeader
              title="Document numbering configuration"
              subtitle="Control prefixes and year formatting for tickets, IBR numbers, PAR references, and audit IDs."
              icon={<FileDigit size={17} />}
            />
            <CardBody>
              <div className="form-grid">
                <TextField
                  label="Service Request prefix"
                  value={draft.documentNumbering.serviceRequestPrefix}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      documentNumbering: {
                        ...draft.documentNumbering,
                        serviceRequestPrefix: e.target.value.toUpperCase(),
                      },
                    })
                  }
                />
                <TextField
                  label="IBR Number prefix"
                  value={draft.documentNumbering.ibrPrefix}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      documentNumbering: {
                        ...draft.documentNumbering,
                        ibrPrefix: e.target.value.toUpperCase(),
                      },
                    })
                  }
                />
                <TextField
                  label="PAR Number prefix"
                  value={draft.documentNumbering.parPrefix}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      documentNumbering: {
                        ...draft.documentNumbering,
                        parPrefix: e.target.value.toUpperCase(),
                      },
                    })
                  }
                />
                <TextField
                  label="Audit Log prefix"
                  value={draft.documentNumbering.auditLogPrefix}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      documentNumbering: {
                        ...draft.documentNumbering,
                        auditLogPrefix: e.target.value.toUpperCase(),
                      },
                    })
                  }
                />
              </div>

              <div className="checklist" style={{ marginTop: 14 }}>
                <label className="checklist__item">
                  <input
                    type="checkbox"
                    checked={draft.documentNumbering.includeYear}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        documentNumbering: {
                          ...draft.documentNumbering,
                          includeYear: e.target.checked,
                        },
                      })
                    }
                  />
                  <span>Include four-digit fiscal year in generated document numbers (e.g., 2026)</span>
                </label>
              </div>

              <div className="decision-summary" style={{ marginTop: 14 }}>
                <div className="decision-summary__row">
                  <span>Service Request preview</span>
                  <strong>{draft.documentNumbering.serviceRequestPrefix}-{yearSample}1059</strong>
                </div>
                <div className="decision-summary__row">
                  <span>IBR Number preview</span>
                  <strong>{draft.documentNumbering.ibrPrefix}-{yearSample}2059</strong>
                </div>
                <div className="decision-summary__row">
                  <span>PAR Number preview</span>
                  <strong>{draft.documentNumbering.parPrefix}-{yearSample}0150</strong>
                </div>
                <div className="decision-summary__row">
                  <span>Audit Log preview</span>
                  <strong>{draft.documentNumbering.auditLogPrefix}-{yearSample}0024</strong>
                </div>
              </div>

              <div className="settings-footer">
                <Button variant="secondary" onClick={() => setDraft(state.settings)}>
                  Reset changes
                </Button>
                <Button
                  icon={Save}
                  onClick={() =>
                    setConfirmSave({
                      section: 'Document Numbering',
                      summary: `${draft.documentNumbering.serviceRequestPrefix}-${yearSample}####`,
                    })
                  }
                >
                  Save numbering format
                </Button>
              </div>
            </CardBody>
          </>
        ) : null}

        {tab === 'categories' ? (
          <>
            <CardHeader
              title="Categories, priorities & workflow statuses"
              subtitle="Reference taxonomy for ITSD service requests and equipment inventory."
              icon={<Tag size={17} />}
            />
            <CardBody>
              <div className="settings-group">
                <p className="detail-section__title">Service categories (Core ITSD workflows)</p>
                <div className="settings-chip-row">
                  {draft.serviceCategories.map((cat) => (
                    <span key={cat} className="ops-chip">{cat}</span>
                  ))}
                </div>
              </div>

              <div className="settings-group">
                <p className="detail-section__title">Request priorities</p>
                <div className="settings-chip-row">
                  {draft.requestPriorities.map((p) => (
                    <span key={p} className="ops-chip">{p}</span>
                  ))}
                </div>
              </div>

              <div className="settings-group">
                <p className="detail-section__title">Request statuses</p>
                <div className="settings-chip-row">
                  {draft.requestStatuses.map((s) => (
                    <span key={s} className="ops-chip">{s}</span>
                  ))}
                </div>
              </div>

              <div className="settings-group">
                <p className="detail-section__title">Equipment categories</p>
                <div className="settings-chip-row">
                  {draft.equipmentCategories.map((cat) => (
                    <span key={cat} className="ops-chip">
                      {cat}
                      {draft.equipmentCategories.length > 1 ? (
                        <button
                          type="button"
                          aria-label={`Remove ${cat}`}
                          onClick={() => removeEquipmentCategory(cat)}
                        >
                          <X size={12} />
                        </button>
                      ) : null}
                    </span>
                  ))}
                </div>
                <div className="settings-add-row">
                  <TextField
                    label="Add equipment category"
                    value={newEquipmentCategory}
                    onChange={(e) => setNewEquipmentCategory(e.target.value)}
                    placeholder="e.g., Network Switch, UPS, Scanner"
                  />
                  <Button
                    variant="secondary"
                    icon={Plus}
                    onClick={addEquipmentCategory}
                    style={{ marginTop: 22 }}
                  >
                    Add
                  </Button>
                </div>
              </div>

              <div className="settings-footer">
                <Button variant="secondary" onClick={() => setDraft(state.settings)}>
                  Reset changes
                </Button>
                <Button
                  icon={Save}
                  onClick={() =>
                    setConfirmSave({
                      section: 'Categories & Taxonomies',
                      summary: `${draft.equipmentCategories.length} equipment categories configured`,
                    })
                  }
                >
                  Save categories
                </Button>
              </div>
            </CardBody>
          </>
        ) : null}

        {tab === 'notifications' ? (
          <>
            <CardHeader
              title="Administrative notification preferences"
              subtitle="Choose which operational events generate alerts in the ITSD Admin Console."
              icon={<Bell size={17} />}
            />
            <CardBody>
              <div className="settings-toggles">
                {(
                  [
                    ['newServiceRequests', 'New service requests', 'Alert when offices lodge new hardware repair, CCTV, or borrowing requests.'],
                    ['pendingApprovals', 'Pending approvals', 'Remind administrators about requests waiting for approval or rejection.'],
                    ['technicianAssignments', 'Technician assignments & reassignments', 'Notify when a repair ticket is assigned or reassigned.'],
                    ['completedRepairs', 'Completed repair reports', 'Alert when a technician submits a completion report awaiting verification.'],
                    ['upcomingCctvReviews', 'Upcoming CCTV reviews', 'Notify ahead of scheduled supervised CCTV viewing sessions.'],
                    ['equipmentDueDates', 'Equipment return due dates', 'Alert as borrowed equipment approaches its committed return date.'],
                    ['overdueReturns', 'Overdue equipment returns', 'Flag equipment loans that pass their committed return date.'],
                    ['inventoryChanges', 'Equipment availability changes', 'Notify when units move between Available, Borrowed, and Under Repair.'],
                  ] as const
                ).map(([key, label, desc]) => (
                  <label key={key} className="settings-toggle-row">
                    <div>
                      <strong>{label}</strong>
                      <p>{desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={draft.notifications[key]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          notifications: {
                            ...draft.notifications,
                            [key]: e.target.checked,
                          },
                        })
                      }
                    />
                  </label>
                ))}
              </div>

              <div className="settings-footer">
                <Button variant="secondary" onClick={() => setDraft(state.settings)}>
                  Reset changes
                </Button>
                <Button
                  icon={Save}
                  onClick={() =>
                    setConfirmSave({
                      section: 'Notification Preferences',
                      summary: `${Object.values(draft.notifications).filter(Boolean).length} of 8 alert channels enabled`,
                    })
                  }
                >
                  Save notification settings
                </Button>
              </div>
            </CardBody>
          </>
        ) : null}
      </Card>

      <ConfirmDialog
        open={Boolean(confirmSave)}
        onClose={() => setConfirmSave(null)}
        onConfirm={handleSaveConfirmed}
        title="Confirm system configuration update"
        description={`Save changes to ${confirmSave?.section ?? 'System Settings'}? This modification will be permanently logged in the Audit Logs.`}
        confirmLabel="Save configuration"
        icon={
          <span className="confirm-icon confirm-icon--default" aria-hidden="true">
            <Settings size={19} />
          </span>
        }
      />
    </div>
  )
}
