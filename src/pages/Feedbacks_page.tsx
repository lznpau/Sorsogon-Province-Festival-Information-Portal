import { useEffect, useState, type FormEvent } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { collection, addDoc, getDocs, query, orderBy } from 'firebase/firestore';
import { auth, db, googleProvider } from '../services/firebase'; 

export interface FeedbackItem {
  id: string;
  name: string;
  message: string;
  imageUrl?: string;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function Feedbacks_page() {
  const [user, setUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthChecking(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let active = true;
    const q = query(collection(db, 'feedbacks'), orderBy('createdAt', 'desc'));

    getDocs(q)
      .then((snap) => {
        if (!active) return;
        const items: FeedbackItem[] = snap.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            name: typeof data.name === 'string' ? data.name : 'Visitor',
            message: typeof data.message === 'string' ? data.message : '',
            imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
          };
        });
        setFeedbacks(items);
      })
      .catch((err) => {
        console.error('Failed to load feedbacks:', err);
      });

    return () => {
      active = false;
    };
  }, []);

  function validateAuthFields(requirePassword = true): string {
    if (!email.trim()) return 'Please enter your email address.';
    if (!isValidEmail(email)) return 'Please enter a valid email address.';
    if (requirePassword) {
      if (!password) return 'Please enter your password.';
      if (authMode === 'signup' && password.length < 6) {
        return 'Password must be at least 6 characters.';
      }
    }
    return '';
  }

  async function handleAuthSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');

    const validationMsg = validateAuthFields(true);
    if (validationMsg) {
      setAuthError(validationMsg);
      return;
    }

    setAuthSubmitting(true);
    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      }
      setPassword('');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/user-not-found' ||
        code === 'auth/wrong-password'
      ) {
        setAuthError('Invalid email or password.');
      } else if (code === 'auth/email-already-in-use') {
        setAuthError('An account with this email already exists. Try logging in.');
      } else {
        setAuthError('Authentication failed. Please check your details and try again.');
      }
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleForgotPassword() {
    setAuthError('');
    setAuthNotice('');
    const emailErr = validateAuthFields(false);
    if (emailErr) {
      setAuthError(emailErr);
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setAuthNotice('Password reset link sent to your email.');
    } catch {
      setAuthError('Could not send reset email. Verify the address first.');
    }
  }

  async function handleGoogleLogin() {
    setAuthError('');
    setAuthNotice('');
    setAuthSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('Google sign-in was cancelled or blocked.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    await signOut(auth);
  }

  async function handleFeedbackSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedbackError('');

    if (!user) {
      setFeedbackError('Please sign in first before uploading feedback.');
      return;
    }
    if (!name.trim() && !message.trim()) {
      setFeedbackError('Please enter your name or a feedback message.');
      return;
    }

    setPosting(true);
    try {
      const displayName = name.trim() || user.email || 'Visitor';
      const cleanMessage = message.trim();

      const docRef = await addDoc(collection(db, 'feedbacks'), {
        name: displayName,
        message: cleanMessage,
        imageUrl: '',
        userId: user.uid,
        createdAt: Date.now(),
      });

      const created: FeedbackItem = {
        id: docRef.id,
        name: displayName,
        message: cleanMessage,
        imageUrl: '',
      };

      setFeedbacks((prev) => [created, ...prev]);
      setName('');
      setMessage('');
    } catch {
      setFeedbackError('Failed to post feedback. Please try again.');
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="feedbacks-page-wrap">
      {authChecking ? (
        <p className="auth-status-text">Checking session...</p>
      ) : !user ? (
        <section className="auth-card-container" aria-label="Sign in to Continue">
          <div className="auth-card">
            <h1 className="auth-card-title">
              {authMode === 'login' ? 'Sign in to Continue' : 'Create an Account'}
            </h1>

            <form onSubmit={handleAuthSubmit} className="auth-form" noValidate>
              <label className="auth-label" htmlFor="auth-email">Email:</label>
              <input
                id="auth-email"
                type="email"
                className="auth-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <label className="auth-label" htmlFor="auth-password">Password:</label>
              <input
                id="auth-password"
                type="password"
                className="auth-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

              {authError && <p className="auth-error-msg" role="alert">{authError}</p>}
              {authNotice && <p className="auth-notice-msg">{authNotice}</p>}

              <button
                type="submit"
                className="auth-primary-btn"
                disabled={authSubmitting}
              >
                {authSubmitting
                  ? 'Please wait...'
                  : authMode === 'login'
                    ? 'Log In'
                    : 'Sign Up'}
              </button>
            </form>

            <div className="auth-divider">
              <span>or</span>
            </div>

            <button
              type="button"
              className="auth-social-btn"
              onClick={handleGoogleLogin}
              disabled={authSubmitting}
            >
              <span>Continue with Google</span>
            </button>

            <button
              type="button"
              className="auth-social-btn"
              onClick={() =>
                setAuthError('Facebook login requires a Facebook App ID configured in Firebase Authentication.')
              }
            >
              <span>Continue with Facebook</span>
            </button>

            <p className="auth-switch-row">
              {authMode === 'login' ? (
                <>
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    className="auth-inline-link"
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
                    className="auth-inline-link"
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
        </section>
      ) : (
        <section className="feedback-upload-section">
          <div className="feedback-user-bar">
            <span>Signed in as <strong>{user.email}</strong></span>
            <button type="button" className="auth-logout-btn" onClick={handleLogout}>
              Log Out
            </button>
          </div>

          <form onSubmit={handleFeedbackSubmit} className="feedback-form-box">
            <h2>Share Your Festival Feedback</h2>
            {feedbackError && <p className="auth-error-msg">{feedbackError}</p>}
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <textarea
              placeholder="Write your feedback..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button type="submit" className="auth-primary-btn" disabled={posting}>
              {posting ? 'Posting...' : 'Submit Feedback'}
            </button>
          </form>
        </section>
      )}

      <section className="feedbacks-list-section">
        <h2>Community Feedbacks</h2>
        {feedbacks.map((item) => (
          <article key={item.id} className="feedback-item-card">
            <strong>{item.name}</strong>
            <p>{item.message}</p>
          </article>
        ))}
      </section>
    </div>
  );
}