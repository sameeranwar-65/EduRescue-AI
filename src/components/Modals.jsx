/**
 * Modals: Sign In, Contact, and Server-Side AI Status (read-only; secrets stay on server)
 * Preserves Sign In & Contact modal styles from Stitch EduRescueAI.html
 */
(function (global) {
  function SignInModal({ isOpen, onClose, onSignIn }) {
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [feedback, setFeedback] = React.useState(false);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
      e.preventDefault();
      setFeedback(true);
      const displayName = email.split('@')[0] || 'Alex M.';
      const formatted = displayName.charAt(0).toUpperCase() + displayName.slice(1);
      setTimeout(() => {
        setFeedback(false);
        onSignIn(formatted);
        onClose();
      }, 650);
    };

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="signin-modal-title"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-navy/50 backdrop-blur-sm"
      >
        <div className="w-full max-w-md rounded-xl bg-surface-container-lowest border border-outline-variant p-6 shadow-xl flex flex-col gap-gutter-md animate-fade-up">
          <div className="flex items-center justify-between">
            <h3 id="signin-modal-title" className="font-headline text-headline-sm text-primary-navy">
              Sign in to EduRescue AI
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sign in dialog"
              className="w-9 h-9 rounded-md border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-primary-navy">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@university.edu"
                className="w-full rounded-md border border-outline-variant bg-surface px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-primary-navy">Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-md border border-outline-variant bg-surface px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="w-full py-3 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-lg shadow-sm hover:opacity-95"
            >
              Sign In
            </button>
          </form>

          {feedback && (
            <p className="font-body text-body-sm text-success text-center">
              Signed in! Syncing your study streak.
            </p>
          )}
        </div>
      </div>
    );
  }

  function ContactModal({ isOpen, onClose }) {
    const [email, setEmail] = React.useState('');
    const [message, setMessage] = React.useState('');
    const [sent, setSent] = React.useState(false);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
      e.preventDefault();
      setSent(true);
      setTimeout(() => {
        setSent(false);
        setEmail('');
        setMessage('');
        onClose();
      }, 900);
    };

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-navy/50 backdrop-blur-sm"
      >
        <div className="w-full max-w-md rounded-xl bg-surface-container-lowest border border-outline-variant p-6 shadow-xl flex flex-col gap-gutter-md animate-fade-up">
          <div className="flex items-center justify-between">
            <h3 id="contact-modal-title" className="font-headline text-headline-sm text-primary-navy">
              Contact EduRescue AI
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close contact dialog"
              className="w-9 h-9 rounded-md border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            Have feedback or institutional inquiries? Send our team a quick note.
          </p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="w-full rounded-md border border-outline-variant bg-surface px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help?"
              className="w-full rounded-md border border-outline-variant bg-surface px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-lg shadow-sm hover:opacity-95"
            >
              Send Message
            </button>
          </form>
          {sent && (
            <p className="font-body text-body-sm text-success text-center">
              Message sent! We will reply within 24 hours.
            </p>
          )}
        </div>
      </div>
    );
  }

  function AiStatusModal({ isOpen, onClose, serverHealth, onRefreshHealth }) {
    if (!isOpen) return null;

    const configured = Boolean(serverHealth?.configured);

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="api-modal-title"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-navy/50 backdrop-blur-sm"
      >
        <div className="w-full max-w-md rounded-xl bg-surface-container-lowest border border-outline-variant p-6 shadow-xl flex flex-col gap-gutter-md animate-fade-up">
          <div className="flex items-center justify-between">
            <h3 id="api-modal-title" className="font-headline text-headline-sm text-primary-navy">
              Server AI Engine Status
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI status dialog"
              className="w-9 h-9 rounded-md border border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <div
            className={`rounded-lg border p-4 flex flex-col gap-gutter-xs ${
              configured
                ? 'border-success/40 bg-tertiary-container/30'
                : 'border-primary/30 bg-primary-container/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-primary-navy">
                Connection Mode
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                  configured
                    ? 'bg-tertiary-container text-on-tertiary-container'
                    : 'bg-primary-container text-on-primary-container'
                }`}
              >
                {configured ? 'Gemini AI Live' : 'Offline Fallback Active'}
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface">
              Model: <span className="font-mono text-mono-sm">{serverHealth?.model || 'gemini-2.5-flash'}</span>
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              {configured
                ? 'API requests are authenticated securely on the server via environment variables.'
                : 'No GEMINI_API_KEY is configured on the server yet. Built-in offline educational content is serving all features.'}
            </p>
          </div>

          {!configured && (
            <div className="rounded-lg bg-surface border border-outline-variant p-4 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-primary-navy">
                Enable Real Gemini AI (Server-Side)
              </span>
              <p className="font-body text-body-sm text-on-surface-variant">
                1. Copy <code className="font-mono text-mono-sm">.env.example</code> to{' '}
                <code className="font-mono text-mono-sm">.env</code> in the project folder.
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                2. Set <code className="font-mono text-mono-sm">GEMINI_API_KEY=your_key</code> and restart{' '}
                <code className="font-mono text-mono-sm">python start_edurescue.py</code>.
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={onRefreshHealth}
              className="px-4 py-2 rounded-md border border-outline-variant font-label text-label-md text-primary-navy hover:bg-surface-container-low"
            >
              Recheck Server
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary font-label text-label-lg shadow-sm hover:opacity-95"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  global.EduRescueComponents = global.EduRescueComponents || {};
  global.EduRescueComponents.SignInModal = SignInModal;
  global.EduRescueComponents.ContactModal = ContactModal;
  global.EduRescueComponents.AiStatusModal = AiStatusModal;
})(window);
