import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../services/firebase.ts';
import type {
  FeedbackItem,
  Festival,
  NotificationItem,
  OrganizerApplication,
  PortalRole,
  ProposedAction,
  ProposedCatalogChange,
  ProposedEntityType,
} from '../types/festival.ts';

// Replace with your exact admin email address
const ADMIN_EMAILS = ['paulenelozano5@gmail.com'];

interface AdminOrganizerDashboardProps {
  currentUserEmail: string;
  currentUserUid: string;
  festivals: Festival[];
  feedbacks: FeedbackItem[];
  onPushNotification?: (notif: NotificationItem) => void;
}

type DashboardTab = 'analytics' | 'catalog' | 'feedbacks' | 'organizers';

export function AdminOrganizerDashboard({
  currentUserEmail,
  currentUserUid,
  festivals,
  feedbacks,
  onPushNotification,
}: AdminOrganizerDashboardProps) {
  const normalizedEmail = currentUserEmail.trim().toLowerCase();
  const isAdmin = ADMIN_EMAILS.some(
    (addr) => addr.trim().toLowerCase() === normalizedEmail
  );

  const [applications, setApplications] = useState<OrganizerApplication[]>([]);
  const [proposals, setProposals] = useState<ProposedCatalogChange[]>([]);
  const [notice, setNotice] = useState('');

  // Organizer application form state
  const [organizationName, setOrganizationName] = useState('');
  const [municipalityOrScope, setMunicipalityOrScope] = useState('');
  const [credentialNote, setCredentialNote] = useState('');
  const [submittingApp, setSubmittingApp] = useState(false);

  // Active role & tab state
  const [requestedRole, setRequestedRole] = useState<PortalRole>('admin');
  const role: PortalRole = isAdmin ? requestedRole : 'organizer';
  const [activeTab, setActiveTab] = useState<DashboardTab>('analytics');

  // Organizer CRUD Form State
  const [entityType, setEntityType] = useState<ProposedEntityType>('festival');
  const [action, setAction] = useState<ProposedAction>('create');
  const [targetFestivalId, setTargetFestivalId] = useState<string>(
    festivals[0]?.id ?? ''
  );
  const [title, setTitle] = useState('');
  const [municipality, setMunicipality] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('Municipal / Cultural');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [submittingProposal, setSubmittingProposal] = useState(false);

  useEffect(() => {
    const qApps = query(
      collection(db, 'organizer_applications'),
      orderBy('createdAt', 'desc')
    );
    const unsubApps = onSnapshot(qApps, (snapshot) => {
      const rows: OrganizerApplication[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          applicantUid: data.applicantUid ?? '',
          applicantEmail: data.applicantEmail ?? '',
          organizationName: data.organizationName ?? '',
          municipalityOrScope: data.municipalityOrScope ?? '',
          credentialNote: data.credentialNote ?? '',
          status: (data.status as OrganizerApplication['status']) ?? 'pending',
        };
      });
      setApplications(rows);
    });

    const qProps = query(
      collection(db, 'catalog_proposals'),
      orderBy('createdAt', 'desc')
    );
    const unsubProps = onSnapshot(qProps, (snapshot) => {
      const items: ProposedCatalogChange[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          entityType: (data.entityType as ProposedEntityType) ?? 'festival',
          action: (data.action as ProposedAction) ?? 'create',
          targetId: data.targetId ?? '',
          payload: (data.payload as Record<string, unknown>) ?? {},
          submittedByEmail: data.submittedByEmail ?? '',
          submittedByUid: data.submittedByUid ?? '',
          status: (data.status as ProposedCatalogChange['status']) ?? 'pending',
        };
      });
      setProposals(items);
    });

    return () => {
      unsubApps();
      unsubProps();
    };
  }, []);

  const myApplication = useMemo(
    () =>
      applications.find(
        (app) =>
          app.applicantUid === currentUserUid ||
          app.applicantEmail.toLowerCase() === normalizedEmail
      ) ?? null,
    [applications, currentUserUid, normalizedEmail]
  );

  const isApprovedOrganizer =
    isAdmin || myApplication?.status === 'approved';

  const canAccessDashboard = isAdmin || isApprovedOrganizer;

  const analytics = useMemo(() => {
    const totalFestivals = festivals.length;
    const approvedFeedbacks = feedbacks.filter(
      (f) => (f.status ?? 'approved') === 'approved'
    );
    const pendingFeedbacks = feedbacks.filter((f) => f.status === 'pending');
    const totalLikes = feedbacks.reduce((sum, f) => sum + (f.likes ?? 0), 0);
    const pendingProposals = proposals.filter((p) => p.status === 'pending');
    const pendingApps = applications.filter((a) => a.status === 'pending');

    const topEngaged = [...approvedFeedbacks]
      .sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))
      .slice(0, 3);

    return {
      totalFestivals,
      approvedCount: approvedFeedbacks.length,
      pendingFeedbackCount: pendingFeedbacks.length,
      totalLikes,
      pendingProposalCount: pendingProposals.length,
      pendingAppCount: pendingApps.length,
      topEngaged,
    };
  }, [festivals, feedbacks, proposals, applications]);

  async function handleSubmitOrganizerApplication(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!currentUserUid || !organizationName.trim() || !credentialNote.trim()) {
      return;
    }
    setSubmittingApp(true);
    setNotice('');

    try {
      await addDoc(collection(db, 'organizer_applications'), {
        applicantUid: currentUserUid,
        applicantEmail: currentUserEmail,
        organizationName: organizationName.trim(),
        municipalityOrScope: municipalityOrScope.trim() || 'Sorsogon Province',
        credentialNote: credentialNote.trim(),
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      setOrganizationName('');
      setMunicipalityOrScope('');
      setCredentialNote('');
      setNotice(
        'Organizer credentials submitted. Waiting for Admin approval before Analytics and Catalog tools unlock.'
      );
    } catch (err: unknown) {
      setNotice(
        err instanceof Error
          ? err.message
          : 'Could not submit organizer application.'
      );
    } finally {
      setSubmittingApp(false);
    }
  }

  async function handleReviewApplication(
    app: OrganizerApplication,
    nextStatus: 'approved' | 'rejected'
  ) {
    setNotice('');
    try {
      await updateDoc(doc(db, 'organizer_applications', app.id), {
        status: nextStatus,
      });
      setNotice(
        `${nextStatus === 'approved' ? 'Approved' : 'Rejected'} organizer request for ${app.applicantEmail}.`
      );
    } catch (err: unknown) {
      setNotice(
        err instanceof Error
          ? err.message
          : 'Failed to update organizer application.'
      );
    }
  }

  function handlePrefillFestival(festId: string) {
    setTargetFestivalId(festId);
    const found = festivals.find((f) => f.id === festId);
    if (found) {
      setTitle(found.title);
      setMunicipality(found.municipality);
      setDate(found.date);
      setCategory(found.category);
      setSummary(found.summary);
      setDescription(found.description);
    }
  }

  async function handleOrganizerSubmitProposal(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isApprovedOrganizer) return;
    setSubmittingProposal(true);
    setNotice('');

    try {
      const payload =
        entityType === 'festival'
          ? {
              title: title.trim(),
              municipality: municipality.trim(),
              date: date.trim(),
              category: category.trim(),
              summary: summary.trim(),
              description: description.trim(),
            }
          : {
              municipality: municipality.trim(),
              title: title.trim() || `${municipality.trim()} Cultural Highlight`,
              date: date.trim() || 'Annual',
              category: category.trim() || 'Municipality Info',
              summary: summary.trim(),
              description: description.trim(),
            };

      await addDoc(collection(db, 'catalog_proposals'), {
        entityType,
        action,
        targetId: action === 'create' ? '' : targetFestivalId,
        payload,
        submittedByEmail: currentUserEmail,
        submittedByUid: currentUserUid,
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      setNotice(
        'Submitted for Admin Verification — Changes stay Pending until approved by an Admin.'
      );
      if (action === 'create') {
        setTitle('');
        setMunicipality('');
        setDate('');
        setSummary('');
        setDescription('');
      }
    } catch (err: unknown) {
      setNotice(
        err instanceof Error ? err.message : 'Failed to submit proposal.'
      );
    } finally {
      setSubmittingProposal(false);
    }
  }

  async function handleApproveProposal(proposal: ProposedCatalogChange) {
    if (!isAdmin) return;
    setNotice('');
    try {
      if (proposal.entityType === 'festival') {
        if (proposal.action === 'create') {
          await addDoc(collection(db, 'festivals'), {
            ...proposal.payload,
            createdAt: serverTimestamp(),
          });
        } else if (proposal.action === 'update' && proposal.targetId) {
          await updateDoc(doc(db, 'festivals', proposal.targetId), {
            ...proposal.payload,
          });
        } else if (proposal.action === 'delete' && proposal.targetId) {
          await deleteDoc(doc(db, 'festivals', proposal.targetId));
        }
      } else if (proposal.action === 'update' && proposal.targetId) {
        await updateDoc(doc(db, 'festivals', proposal.targetId), {
          municipality: proposal.payload.municipality,
          description: proposal.payload.description,
        });
      } else {
        await addDoc(collection(db, 'festivals'), {
          ...proposal.payload,
          createdAt: serverTimestamp(),
        });
      }

      await updateDoc(doc(db, 'catalog_proposals', proposal.id), {
        status: 'approved',
      });
      setNotice(`Approved ${proposal.entityType} (${proposal.action}) proposal.`);
    } catch (err: unknown) {
      setNotice(
        err instanceof Error ? err.message : 'Could not approve proposal.'
      );
    }
  }

  async function handleRejectProposal(proposal: ProposedCatalogChange) {
    if (!isAdmin) return;
    setNotice('');
    try {
      await updateDoc(doc(db, 'catalog_proposals', proposal.id), {
        status: 'rejected',
      });
      setNotice(`Rejected ${proposal.entityType} (${proposal.action}) proposal.`);
    } catch (err: unknown) {
      setNotice(
        err instanceof Error ? err.message : 'Could not reject proposal.'
      );
    }
  }

  async function handleModerateFeedback(
    item: FeedbackItem,
    nextStatus: 'approved' | 'rejected'
  ) {
    if (!isAdmin) return;
    setNotice('');
    try {
      await updateDoc(doc(db, 'feedbacks', item.id), {
        status: nextStatus,
      });

      const notificationId = `notif-mod-${item.id}-${crypto.randomUUID()}`;

      onPushNotification?.({
        id: notificationId,
        type: nextStatus,
        title:
          nextStatus === 'approved'
            ? 'Feedback Approved'
            : 'Feedback Rejected',
        detail:
          nextStatus === 'approved'
            ? `Your feedback "${item.message.slice(0, 48)}" has been approved and is now visible in Community Feedbacks.`
            : `Your feedback "${item.message.slice(0, 48)}" was not approved by the administrator.`,
        timeLabel: 'Just now',
        group: 'TODAY',
        unread: true,
      });

      setNotice(
        nextStatus === 'approved'
          ? `Approved feedback from ${item.name}.`
          : `Rejected feedback from ${item.name}.`
      );
    } catch (err: unknown) {
      setNotice(
        err instanceof Error ? err.message : 'Failed to update feedback status.'
      );
    }
  }

  const pendingProposals = proposals.filter((p) => p.status === 'pending');
  const pendingFeedbacks = feedbacks.filter((f) => f.status === 'pending');
  const pendingApps = applications.filter((a) => a.status === 'pending');

  if (!canAccessDashboard) {
    return (
      <section className="portal-dashboard" aria-label="Organizer Credential Request">
        <div className="dashboard-top-bar">
          <div>
            <h2 className="dashboard-heading">Organizer Access &amp; Credentials</h2>
            <p className="dashboard-sub">
              Submit your organizer credentials below. Access to Analytics and Festival/Municipality proposals opens once approved by the Admin.
            </p>
          </div>
        </div>

        {notice && (
          <div className="dashboard-notice" role="status">
            {notice}
          </div>
        )}

        {myApplication ? (
          <div className="queue-card">
            <div className="queue-card-head">
              <strong>
                {myApplication.organizationName} ({myApplication.municipalityOrScope})
              </strong>
              <span className={`badge-${myApplication.status}`}>
                {myApplication.status.toUpperCase()}
              </span>
            </div>
            <p className="queue-desc">{myApplication.credentialNote}</p>
            <p className="queue-meta">
              {myApplication.status === 'pending'
                ? 'Your application is awaiting Admin review.'
                : 'Your application was not approved. Contact the administrator if you need to reapply.'}
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmitOrganizerApplication}
            className="organizer-crud-form"
          >
            <h3>Apply to Become an Approved Organizer</h3>

            <div className="form-2col">
              <label>
                Organization / LGU / Committee Name
                <input
                  type="text"
                  required
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder="e.g., Bulan Tourism Office"
                />
              </label>

              <label>
                Municipality / Coverage Area
                <input
                  type="text"
                  required
                  value={municipalityOrScope}
                  onChange={(e) => setMunicipalityOrScope(e.target.value)}
                  placeholder="e.g., Bulan, Sorsogon"
                />
              </label>
            </div>

            <label>
              Credentials / Role Proof / Link
              <textarea
                rows={3}
                required
                value={credentialNote}
                onChange={(e) => setCredentialNote(e.target.value)}
                placeholder="State your designation, LGU/event committee affiliation, or verification link..."
              />
            </label>

            <button
              type="submit"
              className="dash-primary-btn"
              disabled={submittingApp}
            >
              {submittingApp ? 'Submitting...' : 'Submit Credentials for Approval'}
            </button>
          </form>
        )}
      </section>
    );
  }

  return (
    <section className="portal-dashboard" aria-label="Admin and Organizer Dashboard">
      <div className="dashboard-top-bar">
        <div>
          <h2 className="dashboard-heading">
            {isAdmin && role === 'admin'
              ? 'Admin Dashboard'
              : 'Organizer Dashboard'}
          </h2>
          <p className="dashboard-sub">
            {isAdmin
              ? 'Admin verified. Review organizer applications, verify catalog changes, and moderate user feedbacks.'
              : 'Approved Organizer. View analytics and submit festival or municipality changes for admin verification.'}
          </p>
        </div>

        {isAdmin && (
          <div className="dashboard-role-switch" role="group" aria-label="Role View">
            <button
              type="button"
              className={`role-pill ${role === 'admin' ? 'active' : ''}`}
              onClick={() => setRequestedRole('admin')}
            >
              Admin
            </button>
            <button
              type="button"
              className={`role-pill ${role === 'organizer' ? 'active' : ''}`}
              onClick={() => setRequestedRole('organizer')}
            >
              Organizer Preview
            </button>
          </div>
        )}
      </div>

      <div className="dashboard-tabs">
        <button
          type="button"
          className={`dash-tab ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          Analytics &amp; Engagement
        </button>

        <button
          type="button"
          className={`dash-tab ${activeTab === 'catalog' ? 'active' : ''}`}
          onClick={() => setActiveTab('catalog')}
        >
          Festivals &amp; Municipalities ({pendingProposals.length} Pending)
        </button>

        {isAdmin && role === 'admin' && (
          <>
            <button
              type="button"
              className={`dash-tab ${activeTab === 'organizers' ? 'active' : ''}`}
              onClick={() => setActiveTab('organizers')}
            >
              Organizer Approvals ({pendingApps.length})
            </button>
            <button
              type="button"
              className={`dash-tab ${activeTab === 'feedbacks' ? 'active' : ''}`}
              onClick={() => setActiveTab('feedbacks')}
            >
              Feedback Approvals ({pendingFeedbacks.length})
            </button>
          </>
        )}
      </div>

      {notice && (
        <div className="dashboard-notice" role="status">
          {notice}
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="analytics-panel">
          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">Listed Festivals</span>
              <strong className="kpi-value">{analytics.totalFestivals}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Approved Feedbacks</span>
              <strong className="kpi-value">{analytics.approvedCount}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Total Likes / Reactions</span>
              <strong className="kpi-value">{analytics.totalLikes}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Pending Verification</span>
              <strong className="kpi-value">
                {analytics.pendingProposalCount +
                  analytics.pendingFeedbackCount +
                  analytics.pendingAppCount}
              </strong>
            </div>
          </div>

          <div className="engagement-box">
            <h3>Top Engaged Community Feedbacks</h3>
            {analytics.topEngaged.length === 0 ? (
              <p className="muted-copy">No approved engagement data yet.</p>
            ) : (
              <ul className="engagement-list">
                {analytics.topEngaged.map((item) => (
                  <li key={item.id}>
                    <span>
                      <strong>{item.name}:</strong> {item.message}
                    </span>
                    <span className="like-badge">♡ {item.likes ?? 0}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {activeTab === 'catalog' && (
        <div className="catalog-mod-grid">
          {(!isAdmin || role === 'organizer') && (
            <form
              onSubmit={handleOrganizerSubmitProposal}
              className="organizer-crud-form"
            >
              <h3>Propose Festival / Municipality Change</h3>
              <p className="muted-copy">
                Saved as <strong>Pending</strong> until an Admin verifies and approves it.
              </p>

              <div className="form-2col">
                <label>
                  Target Type
                  <select
                    value={entityType}
                    onChange={(e) =>
                      setEntityType(e.target.value as ProposedEntityType)
                    }
                  >
                    <option value="festival">Festival</option>
                    <option value="municipality">Municipality Info</option>
                  </select>
                </label>

                <label>
                  Action
                  <select
                    value={action}
                    onChange={(e) => setAction(e.target.value as ProposedAction)}
                  >
                    <option value="create">Create New</option>
                    <option value="update">Update Existing</option>
                    <option value="delete">Delete Existing</option>
                  </select>
                </label>
              </div>

              {action !== 'create' && (
                <label>
                  Existing Record
                  <select
                    value={targetFestivalId}
                    onChange={(e) => handlePrefillFestival(e.target.value)}
                  >
                    {festivals.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.title} ({f.municipality})
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {action !== 'delete' && (
                <>
                  <div className="form-2col">
                    <label>
                      {entityType === 'festival' ? 'Festival Title' : 'Highlight Title'}
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Padaraw Festival"
                      />
                    </label>

                    <label>
                      Municipality / City
                      <input
                        type="text"
                        required
                        value={municipality}
                        onChange={(e) => setMunicipality(e.target.value)}
                        placeholder="e.g., Bulan, Sorsogon"
                      />
                    </label>
                  </div>

                  <div className="form-2col">
                    <label>
                      Date / Schedule
                      <input
                        type="text"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        placeholder="e.g., May 30"
                      />
                    </label>

                    <label>
                      Category
                      <input
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Municipal / Cultural"
                      />
                    </label>
                  </div>

                  <label>
                    Summary
                    <input
                      type="text"
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="Short card summary"
                    />
                  </label>

                  <label>
                    Full Description
                    <textarea
                      rows={3}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Detailed festival or municipality information..."
                    />
                  </label>
                </>
              )}

              <button
                type="submit"
                className="dash-primary-btn"
                disabled={submittingProposal}
              >
                {submittingProposal
                  ? 'Submitting...'
                  : 'Submit for Admin Verification'}
              </button>
            </form>
          )}

          <div className="proposals-queue-box">
            <h3>
              {isAdmin && role === 'admin'
                ? 'Admin Verification Queue (Festivals & Municipalities)'
                : 'Your Submitted Changes'}
            </h3>

            {proposals.length === 0 ? (
              <p className="muted-copy">No catalog proposals recorded yet.</p>
            ) : (
              <div className="queue-list">
                {proposals.map((p) => (
                  <article key={p.id} className="queue-card">
                    <div className="queue-card-head">
                      <strong>
                        {p.action.toUpperCase()} {p.entityType.toUpperCase()}:{' '}
                        {String(
                          p.payload.title ||
                            p.payload.municipality ||
                            p.targetId ||
                            ''
                        )}
                      </strong>
                      <span className={`badge-${p.status}`}>
                        {p.status.toUpperCase()}
                      </span>
                    </div>
                    {Boolean(p.payload.municipality) && (
                      <p className="queue-meta">
                        Municipality: {String(p.payload.municipality)}
                        {p.payload.date ? ` • ${String(p.payload.date)}` : ''}
                      </p>
                    )}
                    {Boolean(p.payload.description) && (
                      <p className="queue-desc">{String(p.payload.description)}</p>
                    )}

                    {isAdmin && role === 'admin' && p.status === 'pending' && (
                      <div className="queue-actions">
                        <button
                          type="button"
                          className="approve-btn"
                          onClick={() => handleApproveProposal(p)}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="reject-btn"
                          onClick={() => handleRejectProposal(p)}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'organizers' && isAdmin && role === 'admin' && (
        <div className="feedback-approval-box">
          <h3>Organizer Credential Requests</h3>
          {applications.length === 0 ? (
            <p className="muted-copy">No organizer applications submitted yet.</p>
          ) : (
            <div className="queue-list">
              {applications.map((app) => (
                <article key={app.id} className="queue-card">
                  <div className="queue-card-head">
                    <strong>
                      {app.organizationName} ({app.applicantEmail})
                    </strong>
                    <span className={`badge-${app.status}`}>
                      {app.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="queue-meta">Scope: {app.municipalityOrScope}</p>
                  <p className="queue-desc">{app.credentialNote}</p>

                  {app.status === 'pending' && (
                    <div className="queue-actions">
                      <button
                        type="button"
                        className="approve-btn"
                        onClick={() => handleReviewApplication(app, 'approved')}
                      >
                        Approve Organizer
                      </button>
                      <button
                        type="button"
                        className="reject-btn"
                        onClick={() => handleReviewApplication(app, 'rejected')}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'feedbacks' && isAdmin && role === 'admin' && (
        <div className="feedback-approval-box">
          <h3>Pending User Feedback Submissions</h3>
          {pendingFeedbacks.length === 0 ? (
            <p className="muted-copy">
              No pending user feedback submissions right now.
            </p>
          ) : (
            <div className="queue-list">
              {pendingFeedbacks.map((item) => (
                <article key={item.id} className="queue-card">
                  <div className="queue-card-head">
                    <strong>{item.name}</strong>
                    <span className="badge-pending">PENDING</span>
                  </div>
                  <p className="queue-desc">{item.message}</p>
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={`Submission by ${item.name}`}
                      className="queue-photo"
                    />
                  )}
                  <div className="queue-actions">
                    <button
                      type="button"
                      className="approve-btn"
                      onClick={() => handleModerateFeedback(item, 'approved')}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="reject-btn"
                      onClick={() => handleModerateFeedback(item, 'rejected')}
                    >
                      Reject
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}