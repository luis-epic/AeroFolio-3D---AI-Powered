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
    <div className="animate-panel-enter flex h-full w-full flex-col">
      <div className="border-b border-white/10 px-6 pt-6 pb-4 pr-16">
        <h2 className="font-display text-xl font-bold tracking-tight text-white md:text-2xl">
          {copy.title}
        </h2>
        <p className="mt-1 text-xs text-emerald-300/85">{statsLabels.signalOpen}</p>
      </div>

      <div className="custom-scrollbar flex flex-1 flex-col items-center [justify-content:safe_center] overflow-y-auto px-6 py-8">
        {githubData ? (
          <dl className="mb-8 grid w-full max-w-md grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/10 bg-white/[0.03] py-4">
            {[
              { label: statsLabels.repos, value: githubData.public_repos },
              { label: statsLabels.stars, value: githubData.stars || 0 },
              { label: statsLabels.followers, value: githubData.followers },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse px-3 text-center">
                <dt className="mt-1 text-xs text-slate-400">{stat.label}</dt>
                <dd className="font-mono text-2xl font-bold tabular-nums text-white">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <StatsWidget data={githubData} error={githubError} labels={statsLabels} />
        )}

        <p className="mb-8 max-w-md text-center text-sm leading-relaxed text-slate-300 text-pretty md:text-base">
          {copy.description}
        </p>

        <ContactLinks copy={copy} />
      </div>
    </div>
  );
};

export default ContactPanel;
