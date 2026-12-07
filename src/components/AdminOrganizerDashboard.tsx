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
  PortalRole,
  ProposedAction,
  ProposedCatalogChange,
  ProposedEntityType,
} from '../types/festival.ts';

interface AdminOrganizerDashboardProps {
  festivals: Festival[];
  feedbacks: FeedbackItem[];
  onPushNotification?: (notif: NotificationItem) => void;
}

type DashboardTab = 'analytics' | 'catalog' | 'feedbacks';

export function AdminOrganizerDashboard({
  festivals,
  feedbacks,
  onPushNotification,
}: AdminOrganizerDashboardProps) {
  const [role, setRole] = useState<PortalRole>('organizer');
  const [activeTab, setActiveTab] = useState<DashboardTab>('analytics');
  const [proposals, setProposals] = useState<ProposedCatalogChange[]>([]);
  const [notice, setNotice] = useState('');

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
    const q = query(
      collection(db, 'catalog_proposals'),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: ProposedCatalogChange[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          entityType: (data.entityType as ProposedEntityType) ?? 'festival',
          action: (data.action as ProposedAction) ?? 'create',
          targetId: data.targetId ?? '',
          payload: (data.payload as Record<string, unknown>) ?? {},
          submittedByEmail: data.submittedByEmail ?? 'organizer@portal.local',
          submittedByUid: data.submittedByUid ?? '',
          status: (data.status as ProposedCatalogChange['status']) ?? 'pending',
        };
      });
      setProposals(items);
    });
    return () => unsubscribe();
  }, []);

  // Analytics & Engagement Metrics
  const analytics = useMemo(() => {
    const totalFestivals = festivals.length;
    const approvedFeedbacks = feedbacks.filter(
      (f) => (f.status ?? 'approved') === 'approved'
    );
    const pendingFeedbacks = feedbacks.filter((f) => f.status === 'pending');
    const rejectedFeedbacks = feedbacks.filter((f) => f.status === 'rejected');
    const totalLikes = feedbacks.reduce((sum, f) => sum + (f.likes ?? 0), 0);
    const pendingProposals = proposals.filter((p) => p.status === 'pending');

    const topEngaged = [...approvedFeedbacks]
      .sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))
      .slice(0, 3);

    return {
      totalFestivals,
      approvedCount: approvedFeedbacks.length,
      pendingFeedbackCount: pendingFeedbacks.length,
      rejectedFeedbackCount: rejectedFeedbacks.length,
      totalLikes,
      pendingProposalCount: pendingProposals.length,
      topEngaged,
    };
  }, [festivals, feedbacks, proposals]);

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
        submittedByEmail: 'organizer@sorsogon-portal',
        submittedByUid: 'organizer',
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
      } else {
        // Municipality update/entry stored under festivals/municipalities collection
        if (proposal.action === 'update' && proposal.targetId) {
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
    setNotice('');
    try {
      await updateDoc(doc(db, 'feedbacks', item.id), {
        status: nextStatus,
      });

      onPushNotification?.({
        id: `notif-mod-${item.id}-${Date.now()}`,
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

  return (
    <section className="portal-dashboard" aria-label="Admin and Organizer Dashboard">
      <div className="dashboard-top-bar">
        <div>
          <h2 className="dashboard-heading">
            {role === 'admin' ? 'Admin Dashboard' : 'Organizer Dashboard'}
          </h2>
          <p className="dashboard-sub">
            {role === 'admin'
              ? 'Monitor analytics, verify organizer catalog updates, and approve or reject user feedbacks.'
              : 'Monitor analytics and submit festival or municipality changes for admin verification.'}
          </p>
        </div>

        <div className="dashboard-role-switch" role="group" aria-label="Role View">
          <button
            type="button"
            className={`role-pill ${role === 'organizer' ? 'active' : ''}`}
            onClick={() => setRole('organizer')}
          >
            Organizer
          </button>
          <button
            type="button"
            className={`role-pill ${role === 'admin' ? 'active' : ''}`}
            onClick={() => setRole('admin')}
          >
            Admin
          </button>
        </div>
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
        {role === 'admin' && (
          <button
            type="button"
            className={`dash-tab ${activeTab === 'feedbacks' ? 'active' : ''}`}
            onClick={() => setActiveTab('feedbacks')}
          >
            Feedback Approvals ({pendingFeedbacks.length})
          </button>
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
                {analytics.pendingProposalCount + analytics.pendingFeedbackCount}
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
          {role === 'organizer' && (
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
              {role === 'admin'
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
                        {String(p.payload.title || p.payload.municipality || p.targetId || '')}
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

                    {role === 'admin' && p.status === 'pending' && (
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

      {activeTab === 'feedbacks' && role === 'admin' && (
        <div className="feedback-approval-box">
          <h3>Pending User Feedback Submissions</h3>
          {pendingFeedbacks.length === 0 ? (
            <p className="muted-copy">No pending user feedback submissions right now.</p>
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