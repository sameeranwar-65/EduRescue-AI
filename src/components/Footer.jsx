/**
 * Footer Component — Preserved from Google Stitch EduRescueAI.html
 */
(function (global) {
  function Footer({ onNavigateSection, onOpenContact }) {
    const { BrandLogo } = global.EduRescueComponents;

    return (
      <footer className="bg-primary-navy text-on-secondary border-t border-outline-variant/20 mt-auto">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm max-w-sm">
            <div className="flex items-center gap-gutter-sm">
              <BrandLogo small />
              <span className="font-headline text-title-lg text-on-secondary">
                EduRescue AI
              </span>
            </div>
            <p className="font-body text-body-sm text-outline">
              Turn Confusion Into Clarity. Your personal AI learning companion for mastering complex concepts faster.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-lg">
            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('features');
              }}
              className="font-label text-label-lg text-outline hover:text-on-secondary transition-colors duration-state-change"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('how-it-works');
              }}
              className="font-label text-label-lg text-outline hover:text-on-secondary transition-colors duration-state-change"
            >
              About
            </a>
            <button
              id="footer-contact-btn"
              type="button"
              onClick={onOpenContact}
              className="font-label text-label-lg text-outline hover:text-on-secondary transition-colors duration-state-change"
            >
              Contact
            </button>
          </div>
        </div>
        <div className="border-t border-outline-variant/15">
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-5 flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
            <p className="font-body text-body-sm text-outline">
              © 2026 EduRescue AI. All rights reserved.
            </p>
            <p className="font-body text-body-sm text-outline">
              Built for focused learners.
            </p>
          </div>
        </div>
      </footer>
    );
  }

  global.EduRescueComponents = global.EduRescueComponents || {};
  global.EduRescueComponents.Footer = Footer;
})(window);
