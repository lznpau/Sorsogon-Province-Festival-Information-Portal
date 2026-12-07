import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { AdminOrganizerDashboard } from '../components/AdminOrganizerDashboard.tsx';
import { auth, db } from '../services/firebase.ts';
import type { FeedbackItem, Festival, NotificationItem } from '../types/festival.ts';

type FeedbackView = 'feed' | 'composer' | 'notifications' | 'dashboard';

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'like',
    title: 'Someone Liked Your Feedback',
    detail: 'Maria Santos liked your feedback on the Kasanggayahan Festival.',
    timeLabel: '2 minutes ago',
    group: 'TODAY',
    unread: true,
  },
  {
    id: 'notif-2',
    type: 'like',
    title: 'Someone Liked Your Feedback',
    detail: 'Park Seo Joon liked your feedback on the Kasanggayahan Festival.',
    timeLabel: '37 minutes ago',
    group: 'TODAY',
    unread: true,
  },
  {
    id: 'notif-3',
    type: 'approved',
    title: 'Feedback Approved',
    detail:
      'Your festival photo submission has been approved and is now visible in the community gallery.',
    timeLabel: 'Yesterday, 3:45 pm',
    group: 'YESTERDAY',
    unread: false,
  },
];

interface Feedbacks_pageProps {
  externalView?: 'feed' | 'notifications';
  onClearExternalView?: () => void;
  festivals?: Festival[];
}

export function Feedbacks_page({
  externalView,
  onClearExternalView,
  festivals = [],
}: Feedbacks_pageProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [view, setView] = useState<FeedbackView>('feed');
  const [notifTab, setNotifTab] = useState<'all' | 'unread'>('all');
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [message, setMessage] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [photoName, setPhotoName] = useState<string>('');
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');

  const activeView: FeedbackView =
    externalView === 'notifications' ? 'notifications' : view;

  function openView(nextView: FeedbackView) {
    onClearExternalView?.();
    setView(nextView);
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser?.email) {
        setAuthorEmail((prev) => prev || currentUser.email || '');
      }
      if (!currentUser) {
        setView('feed');
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'feedbacks'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rows: FeedbackItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          authorUid: data.authorUid ?? '',
          name: data.name ?? 'Anonymous',
          email: data.email ?? '',
          message: data.message ?? '',
          imageUrl: data.imageUrl ?? '',
          status: data.status ?? 'approved',
          likes: typeof data.likes === 'number' ? data.likes : 0,
        };
      });
      setFeedbacks(rows);
    });
    return () => unsubscribe();
  }, [user]);

  const approvedFeedbacks = useMemo(
    () => feedbacks.filter((item) => (item.status ?? 'approved') === 'approved'),
    [feedbacks]
  );

  const mySubmissions = useMemo(
    () =>
      user
        ? feedbacks.filter(
            (item) =>
              item.authorUid === user.uid &&
              (item.status === 'pending' || item.status === 'rejected')
          )
        : [],
    [feedbacks, user]
  );

  async function handleAuthSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthSubmitting(true);

    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        openView('feed');
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
        setAuthNotice('Account created successfully.');
        openView('feed');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setAuthError(msg);
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setAuthError('');
    setAuthNotice('');
    setAuthSubmitting(true);

    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      openView('feed');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      setAuthError(msg);
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleFacebookSignIn() {
    setAuthError('');
    setAuthNotice('');
    setAuthSubmitting(true);

    try {
      const provider = new FacebookAuthProvider();
      await signInWithPopup(auth, provider);
      openView('feed');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Facebook sign-in failed.';
      setAuthError(msg);
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleForgotPassword() {
    setAuthError('');
    setAuthNotice('');
    if (!email.trim()) {
      setAuthError('Enter your email address first to reset your password.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setAuthNotice('Password reset link sent to your email.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not send reset email.';
      setAuthError(msg);
    }
  }

  async function handleLogout() {
    await signOut(auth);
    openView('feed');
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleResetComposer() {
    setAuthorName('');
    setAuthorEmail(user?.email ?? '');
    setMessage('');
    setPhotoPreview('');
    setPhotoName('');
    setPermissionConfirmed(false);
  }

  async function handleFeedbackSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user || !message.trim()) return;

    if (photoPreview && !permissionConfirmed) {
      setStatusNotice('Please confirm that you have permission to share this photo.');
      return;
    }

    setSubmitting(true);
    setStatusNotice('');

    try {
      await addDoc(collection(db, 'feedbacks'), {
        authorUid: user.uid,
        name:
          authorName.trim() ||
          user.displayName ||
          user.email?.split('@')[0] ||
          'Anonymous',
        email: authorEmail.trim() || user.email || '',
        message: message.trim(),
        imageUrl: photoPreview || '',
        status: 'pending',
        likes: 0,
        createdAt: serverTimestamp(),
      });

      setNotifications((prev) => [
        {
          id: `notif-pending-${Date.now()}`,
          type: 'like',
          title: 'Feedback Pending Admin Approval',
          detail:
            'Your feedback has been saved as Pending and is waiting for administrator review.',
          timeLabel: 'Just now',
          group: 'TODAY',
          unread: true,
        },
        ...prev,
      ]);

      handleResetComposer();
      setStatusNotice('Pending Saved');
      openView('feed');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save feedback.';
      setStatusNotice(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLikeFeedback(item: FeedbackItem) {
    if (!user) return;
    const nextLikes = (item.likes ?? 0) + 1;

    try {
      await updateDoc(doc(db, 'feedbacks', item.id), {
        likes: nextLikes,
      });
    } catch {
      // Ignore if Firestore doc uses local fallback state
    }

    setNotifications((prev) => [
      {
        id: `notif-like-${Date.now()}`,
        type: 'like',
        title: 'Someone Liked Your Feedback',
        detail: `${user.displayName ?? user.email ?? 'A community member'} liked feedback on "${item.message.slice(0, 42)}".`,
        timeLabel: 'Just now',
        group: 'TODAY',
        unread: true,
      },
      ...prev,
    ]);
  }

  function handleSelectNotification(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  }

  const visibleNotifications =
    notifTab === 'unread'
      ? notifications.filter((n) => n.unread)
      : notifications;

  const todayNotifs = visibleNotifications.filter((n) => n.group === 'TODAY');
  const yesterdayNotifs = visibleNotifications.filter((n) => n.group === 'YESTERDAY');

  if (authLoading) {
    return (
      <div className="feedbacks-page-wrap">
        <p className="feedbacks-status-text">Checking account session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="feedbacks-page-wrap auth-screen-wrap">
        <div className="auth-wireframe-card">
          <h1 className="auth-wireframe-heading">
            {authMode === 'login' ? 'Sign in to Continue' : 'Create an Account'}
          </h1>

          {authNotice && <p className="feedback-notice-ok">{authNotice}</p>}
          {authError && <p className="feedback-notice-err">{authError}</p>}

          <form onSubmit={handleAuthSubmit} className="auth-wireframe-form">
            <div className="auth-field-group">
              <label htmlFor="auth-email">Email:</label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
              />
            </div>

            <div className="auth-field-group">
              <label htmlFor="auth-password">Password:</label>
              <input
                id="auth-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
              {authMode === 'login' && (
                <button
                  type="button"
                  className="auth-forgot-link"
                  onClick={handleForgotPassword}
                >
                  Forgot password?
                </button>
              )}
            </div>

            <button
              type="submit"
              className="auth-login-pill-btn"
              disabled={authSubmitting}
            >
              {authSubmitting
                ? 'Please wait...'
                : authMode === 'login'
                ? 'Log In'
                : 'Sign Up'}
            </button>
          </form>

          <div className="auth-or-divider" role="separator">
            <span>or</span>
          </div>

          <div className="auth-social-stack">
            <button
              type="button"
              className="auth-social-pill-btn"
              onClick={handleGoogleSignIn}
              disabled={authSubmitting}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <button
              type="button"
              className="auth-social-pill-btn"
              onClick={handleFacebookSignIn}
              disabled={authSubmitting}
            >
              <span>Continue with Facebook</span>
            </button>
          </div>

          <p className="auth-switch-footer">
            {authMode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  className="auth-switch-link"
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthError('');
                    setAuthNotice('');
                  }}
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  className="auth-switch-link"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setAuthNotice('');
                  }}
                >
                  Log In
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    );
  }

  if (activeView === 'notifications') {
    return (
      <div className="feedbacks-page-wrap notif-screen">
        <div className="notif-top-bar">
          <button
            type="button"
            className="pill-back-btn"
            onClick={() => openView('feed')}
          >
            <span aria-hidden="true">←</span>
            <span>Back</span>
          </button>

          <h1 className="notif-main-heading">Notifications</h1>

          <button
            type="button"
            className="notif-bell-btn"
            onClick={() => openView('notifications')}
            aria-label="Notifications"
          >
            🔔
          </button>
        </div>

        <div className="notif-tabs">
          <button
            type="button"
            className={`notif-tab ${notifTab === 'all' ? 'active' : ''}`}
            onClick={() => setNotifTab('all')}
          >
            All
          </button>
          <button
            type="button"
            className={`notif-tab ${notifTab === 'unread' ? 'active' : ''}`}
            onClick={() => setNotifTab('unread')}
          >
            Unread
          </button>
        </div>

        {todayNotifs.length > 0 && (
          <section className="notif-group">
            <h2 className="notif-group-label">TODAY</h2>
            <div className="notif-list">
              {todayNotifs.map((n) => (
                <article
                  key={n.id}
                  className={`notif-card ${n.unread ? 'is-unread' : ''}`}
                  onClick={() => handleSelectNotification(n.id)}
                >
                  <span className="notif-icon heart" aria-hidden="true">
                    ♡
                  </span>
                  <div className="notif-body">
                    <h3 className="notif-title">{n.title}</h3>
                    <p className="notif-detail">{n.detail}</p>
                    <span className="notif-time">{n.timeLabel}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {yesterdayNotifs.length > 0 && (
          <section className="notif-group">
            <h2 className="notif-group-label">YESTERDAY</h2>
            <div className="notif-list">
              {yesterdayNotifs.map((n) => (
                <article
                  key={n.id}
                  className={`notif-card ${n.unread ? 'is-unread' : ''}`}
                  onClick={() => handleSelectNotification(n.id)}
                >
                  <span
                    className={`notif-icon ${n.type === 'rejected' ? 'rejected' : 'approved'}`}
                    aria-hidden="true"
                  >
                    {n.type === 'rejected' ? '✕' : '✓'}
                  </span>
                  <div className="notif-body">
                    <h3 className="notif-title">{n.title}</h3>
                    <p className="notif-detail">{n.detail}</p>
                    <span className="notif-time">{n.timeLabel}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {visibleNotifications.length === 0 && (
          <p className="feedbacks-empty-msg">No notifications in this tab yet.</p>
        )}
      </div>
    );
  }

  if (activeView === 'composer') {
    return (
      <div className="feedbacks-page-wrap composer-screen">
        <div className="composer-top-row">
          <button
            type="button"
            className="pill-back-btn"
            onClick={() => openView('feed')}
          >
            <span aria-hidden="true">←</span>
            <span>Back</span>
          </button>

          <button
            type="button"
            className="notif-bell-btn"
            onClick={() => openView('notifications')}
            aria-label="View notifications"
          >
            🔔
          </button>
        </div>

        <h1 className="composer-heading">Share Your Festival Moments</h1>

        <form onSubmit={handleFeedbackSubmit} className="composer-layout">
          <div className="composer-left-box">
            <div className="composer-row-2col">
              <div className="composer-field">
                <label htmlFor="fb-name">Name (Optional)</label>
                <input
                  id="fb-name"
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Enter your name"
                />
              </div>

              <div className="composer-field">
                <label htmlFor="fb-email">Email (Optional)</label>
                <input
                  id="fb-email"
                  type="email"
                  value={authorEmail}
                  onChange={(e) => setAuthorEmail(e.target.value)}
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div className="composer-field">
              <label htmlFor="fb-message">Your Message</label>
              <textarea
                id="fb-message"
                rows={6}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you think..."
              />
            </div>
          </div>

          <div className="composer-right-col">
            <div className="composer-upload-box">
              <div className="upload-cloud-icon" aria-hidden="true">☁︎↑</div>
              <h2 className="upload-title">Upload Your Photos</h2>
              <p className="upload-hint">Drag and drop your images here or browse files</p>
              <p className="upload-types">JPG · JPEG · PNG</p>

              <div className="upload-dropzone">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Selected preview"
                    className="upload-preview-img"
                  />
                ) : null}

                <label className="browse-files-btn">
                  Browse Files
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                    onChange={handleFileChange}
                    hidden
                  />
                </label>

                {photoName && <span className="upload-filename">{photoName}</span>}
              </div>

              <label className="upload-permission-row">
                <input
                  type="checkbox"
                  checked={permissionConfirmed}
                  onChange={(e) => setPermissionConfirmed(e.target.checked)}
                />
                <span>
                  I confirm that I have permission to share this photo.
                  <small>
                    Photos will be reviewed by the administrator before appearing in the public gallery.
                  </small>
                </span>
              </label>
            </div>

            <div className="composer-actions-row">
              <button
                type="button"
                className="composer-reset-btn"
                onClick={handleResetComposer}
              >
                ↺ Reset
              </button>

              <button
                type="submit"
                className="composer-submit-btn"
                disabled={submitting}
              >
                <span>✈</span>
                <span>{submitting ? 'Saving...' : 'Submit Feedback'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  if (activeView === 'dashboard') {
    return (
      <div className="feedbacks-page-wrap dashboard-screen">
        <div className="feedback-session-bar">
          <span>
            Signed in as <strong>{user.email}</strong>
          </span>
          <div className="feedback-session-btns">
            <button
              type="button"
              className="pill-back-btn"
              onClick={() => openView('feed')}
            >
              <span aria-hidden="true">←</span>
              <span>Community Feed</span>
            </button>
            <button
              type="button"
              className="notif-bell-btn"
              onClick={() => openView('notifications')}
              aria-label="Notifications"
            >
              🔔
            </button>
            <button
              type="button"
              className="feedback-logout-btn"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </div>
        </div>

        <AdminOrganizerDashboard
          festivals={festivals}
          feedbacks={feedbacks}
          onPushNotification={(notif) =>
            setNotifications((prev) => [notif, ...prev])
          }
        />
      </div>
    );
  }

  return (
    <div className="feedbacks-page-wrap feed-screen">
      <div className="feedback-session-bar">
        <span>
          Signed in as <strong>{user.email}</strong>
        </span>
        <div className="feedback-session-btns">
          <button
            type="button"
            className="feedback-dash-btn"
            onClick={() => openView('dashboard')}
          >
            Admin / Organizer Dashboard
          </button>
          
          <button
            type="button"
            className="feedback-logout-btn"
            onClick={handleLogout}
          >
            Log Out
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="pending-saved-banner" role="status">
          <span>
            {statusNotice === 'Pending Saved'
              ? 'Pending Saved — Your feedback is saved as Pending until approved by the admin.'
              : statusNotice}
          </span>
          <button
            type="button"
            className="banner-dismiss-btn"
            onClick={() => setStatusNotice('')}
          >
            ✕
          </button>
        </div>
      )}

      {mySubmissions.length > 0 && (
        <section className="my-submissions-box" aria-label="My Pending Submissions">
          <h2 className="section-subheading">Your Submitted Posts</h2>
          <div className="community-feed-list">
            {mySubmissions.map((item) => (
              <article key={item.id} className="community-post-card status-card">
                <div className="post-card-top">
                  <strong>{item.name}</strong>
                  <span className={`status-pill status-${item.status ?? 'pending'}`}>
                    {(item.status ?? 'pending').toUpperCase()}
                  </span>
                </div>
                <p className="post-card-message">{item.message}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="community-feed-section" aria-label="Community Feedbacks">
        <h1 className="community-feed-heading">Community Feedbacks</h1>

        {approvedFeedbacks.length === 0 ? (
          <p className="feedbacks-empty-msg">
            No community feedbacks yet. Click the + button to share a festival moment.
          </p>
        ) : (
          <div className="community-feed-list">
            {approvedFeedbacks.map((item) => (
              <article key={item.id} className="community-post-card">
                <div className="post-card-top">
                  <strong>{item.name}</strong>
                </div>
                <p className="post-card-message">{item.message}</p>
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={`Feedback by ${item.name}`}
                    className="post-card-photo"
                  />
                )}
                <div className="post-card-footer">
                  <button
                    type="button"
                    className="post-like-btn"
                    onClick={() => handleLikeFeedback(item)}
                  >
                    ♡ Like ({item.likes ?? 0})
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <button
        type="button"
        className="floating-add-btn"
        onClick={() => {
          setStatusNotice('');
          openView('composer');
        }}
        aria-label="Add feedback"
        title="Share festival feedback"
      >
        +
      </button>
    </div>
  );
}