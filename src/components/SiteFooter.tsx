import React from 'react';

const SiteFooter: React.FC = () => (
  <footer className="site-footer mt-16 border-t border-slate-800">
    <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-slate-500 md:flex-row md:items-start md:justify-between md:px-8">
      <p className="max-w-xl">
        An independent reference. Not endorsed by OWASP, Google or MITRE. Framework texts are summarised or adapted:
        check the linked source before relying on them.
      </p>
      <p className="shrink-0 md:text-right">
        Made with <span aria-label="love">❤️</span> by Gabriele Mossino
        <br />
        <a
          href="https://github.com/chmod-600/AI-Security-Nexus"
          target="_blank"
          rel="noopener noreferrer"
          className="text-cyan-400 hover:underline"
        >
          Source on GitHub
        </a>
        {' · '}
        <a href="https://thatsabyte.com/" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
          A That&apos;s a Byte project
        </a>
      </p>
    </div>
  </footer>
);

export default SiteFooter;
