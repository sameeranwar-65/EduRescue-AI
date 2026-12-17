/**
 * Sticky Responsive Navigation Bar — Preserved from Google Stitch EduRescueAI.html
 */
(function (global) {
  function BrandLogo({ small }) {
    return (
      <div
        className={`${
          small ? 'w-8 h-8' : 'w-9 h-9'
        } rounded-md bg-gradient-to-br from-purple to-blue-deep flex items-center justify-center text-on-primary shadow-sm group-hover:scale-105 transition-transform duration-state-change`}
      >
        <svg
          className={small ? 'w-4 h-4' : 'w-5 h-5'}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3L4 7.5V16.5L12 21L20 16.5V7.5L12 3Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M12 8L13.5 11.2L17 12L13.5 12.8L12 16L10.5 12.8L7 12L10.5 11.2L12 8Z"
            fill="currentColor"
          />
        </svg>
      </div>
    );
  }

  function Navbar({
    activeSection,
    onNavigateSection,
    onOpenSignIn,
    onOpenApiConfig,
    userName,
    serverConfigured,
  }) {
    const [mobileOpen, setMobileOpen] = React.useState(false);

    const handleLinkClick = (e, targetId, sidebarTab) => {
      e.preventDefault();
      setMobileOpen(false);
      onNavigateSection(targetId, sidebarTab);
    };

    return (
      <header className="sticky top-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          {/* Left: Logo */}
          <a
            href="#home"
            onClick={(e) => handleLinkClick(e, 'home')}
            className="flex items-center gap-gutter-sm group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
          >
            <BrandLogo />
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-primary-navy leading-none tracking-tight">
                EduRescue <span className="text-primary">AI</span>
              </span>
            </div>
          </a>

          {/* Center: Nav Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-gutter-lg"
          >
            <a
              href="#home"
              onClick={(e) => handleLinkClick(e, 'home')}
              className={`font-label text-label-lg transition-colors duration-state-change ${
                activeSection === 'home'
                  ? 'text-primary-navy'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Home
            </a>
            <a
              href="#features"
              onClick={(e) => handleLinkClick(e, 'features')}
              className={`font-label text-label-lg transition-colors duration-state-change ${
                activeSection === 'features'
                  ? 'text-primary-navy'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={(e) => handleLinkClick(e, 'how-it-works')}
              className={`font-label text-label-lg transition-colors duration-state-change ${
                activeSection === 'how-it-works'
                  ? 'text-primary-navy'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              How It Works
            </a>
            <a
              href="#dashboard"
              onClick={(e) => handleLinkClick(e, 'dashboard', 'ai-explainer')}
              className={`font-label text-label-lg transition-colors duration-state-change ${
                activeSection === 'dashboard'
                  ? 'text-primary-navy'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Dashboard
            </a>
          </nav>

          {/* Right: AI Status + Auth + CTA + Mobile Menu Toggle */}
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onOpenApiConfig}
              title={
                serverConfigured
                  ? 'Connected to server-side Google Gemini API'
                  : 'Server using offline fallback mode (set GEMINI_API_KEY in .env to enable Gemini)'
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-primary font-label text-label-sm transition-colors duration-state-change"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  serverConfigured ? 'bg-success' : 'bg-electric-blue'
                }`}
              />
              <span>{serverConfigured ? 'Gemini Live' : 'Offline Fallback'}</span>
            </button>

            <button
              id="open-signin-btn"
              type="button"
              onClick={onOpenSignIn}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-md font-label text-label-lg text-primary-navy hover:bg-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span>{userName || 'Sign In'}</span>
            </button>

            <a
              href="#dashboard"
              onClick={(e) => handleLinkClick(e, 'dashboard', 'ai-explainer')}
              className="inline-flex items-center justify-center gap-gutter-xs px-3.5 sm:px-4 py-2 rounded-md bg-gradient-to-r from-purple to-blue-deep text-on-primary shadow-sm hover:opacity-95 hover:-translate-y-0.5 transition-transform duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 shrink-0 whitespace-nowrap"
            >
              <span className="font-label text-label-lg">Get Started</span>
            </a>

            <button
              id="mobile-menu-btn"
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-outline-variant bg-surface-container-lowest text-primary-navy hover:bg-surface-container-low transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                {mobileOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Navigation Drawer */}
        {mobileOpen && (
          <div
            id="mobile-menu"
            className="md:hidden border-t border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-md"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-sm">
              <a
                href="#home"
                onClick={(e) => handleLinkClick(e, 'home')}
                className="px-3 py-2 rounded-md font-label text-label-lg text-primary-navy hover:bg-surface-container-low"
              >
                Home
              </a>
              <a
                href="#features"
                onClick={(e) => handleLinkClick(e, 'features')}
                className="px-3 py-2 rounded-md font-label text-label-lg text-on-surface hover:bg-surface-container-low"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={(e) => handleLinkClick(e, 'how-it-works')}
                className="px-3 py-2 rounded-md font-label text-label-lg text-on-surface hover:bg-surface-container-low"
              >
                How It Works
              </a>
              <a
                href="#dashboard"
                onClick={(e) => handleLinkClick(e, 'dashboard', 'ai-explainer')}
                className="px-3 py-2 rounded-md font-label text-label-lg text-on-surface hover:bg-surface-container-low"
              >
                Dashboard
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenApiConfig();
                }}
                className="px-3 py-2 rounded-md font-label text-label-lg text-primary text-left hover:bg-surface-container-low"
              >
                {serverConfigured ? 'AI Engine (Gemini Live)' : 'AI Engine (Offline Fallback)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenSignIn();
                }}
                className="mt-1 w-full px-4 py-2.5 rounded-md border border-outline-variant font-label text-label-lg text-primary-navy text-center hover:bg-surface-container-low"
              >
                {userName ? `Signed in as ${userName}` : 'Sign In'}
              </button>
            </nav>
          </div>
        )}
      </header>
    );
  }

  global.EduRescueComponents = global.EduRescueComponents || {};
  global.EduRescueComponents.BrandLogo = BrandLogo;
  global.EduRescueComponents.Navbar = Navbar;
})(window);
