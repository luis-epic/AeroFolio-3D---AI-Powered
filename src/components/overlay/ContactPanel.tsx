import React from 'react';
import { GitHubFailureReason, GitHubProfile } from '../../services/githubService';
import ContactLinks from './ContactLinks';
import StatsWidget from './StatsWidget';

interface ContactPanelProps {
  copy: {
    title: string;
    description: string;
    email: string;
    linkedin: string;
    github: string;
  };
  statsLabels: {
    repos: string;
    stars: string;
    followers: string;
    signalOpen: string;
    fetching: string;
    rateLimited: string;
    unavailable: string;
    viewOnGitHub: string;
  };
  githubData: GitHubProfile | null;
  githubError: GitHubFailureReason | null;
}

const ContactPanel: React.FC<ContactPanelProps> = ({
  copy,
  statsLabels,
  githubData,
  githubError,
}) => {
  return (
    <div className="animate-panel-enter flex min-h-0 flex-1 w-full flex-col">
      <div className="shrink-0 border-b border-white/10 px-4 pt-3 pb-3 pr-16 md:px-6 md:pt-6 md:pb-4">
        <h2 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl md:text-2xl">
          {copy.title}
        </h2>
        <p className="mt-1 text-xs text-emerald-300/85">{statsLabels.signalOpen}</p>
      </div>

      <div className="custom-scrollbar flex flex-1 flex-col items-center [justify-content:safe_center] overflow-y-auto px-4 py-5 md:px-6 md:py-8">
        {githubData ? (
          <dl className="mb-6 grid w-full max-w-md grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/10 bg-white/[0.03] py-3.5 md:mb-8 md:py-4">
            {[
              { label: statsLabels.repos, value: githubData.public_repos },
              { label: statsLabels.stars, value: githubData.stars || 0 },
              { label: statsLabels.followers, value: githubData.followers },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse px-2 text-center sm:px-3">
                <dt className="mt-1 truncate text-[11px] text-slate-400 sm:text-xs">{stat.label}</dt>
                <dd className="font-mono text-xl font-bold tabular-nums text-white sm:text-2xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <StatsWidget data={githubData} error={githubError} labels={statsLabels} />
        )}

        <p className="mb-6 max-w-md text-center text-sm leading-relaxed text-slate-300 text-pretty md:mb-8 md:text-base">
          {copy.description}
        </p>

        <ContactLinks copy={copy} />
      </div>
    </div>
  );
};

export default ContactPanel;
