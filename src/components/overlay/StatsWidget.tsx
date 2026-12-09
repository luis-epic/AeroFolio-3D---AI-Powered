import React from 'react';
import { GitHubFailureReason, GitHubProfile } from '../../services/githubService';

interface StatsWidgetProps {
  data: GitHubProfile | null;
  error: GitHubFailureReason | null;
  labels: {
    fetching: string;
    rateLimited: string;
    unavailable: string;
    viewOnGitHub: string;
  };
}

const StatsWidget: React.FC<StatsWidgetProps> = ({ data, error, labels }) => {
  if (data) {
    return (
      <div className="mb-8 w-full max-w-md rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
        <div className="grid grid-cols-3 divide-x divide-white/10 text-center">
          <div className="px-2">
            <div className="font-mono text-lg font-bold tabular-nums text-white">
              {data.public_repos}
            </div>
            <div className="text-xs text-slate-400">Repos</div>
          </div>
          <div className="px-2">
            <div className="font-mono text-lg font-bold tabular-nums text-white">
              {data.followers}
            </div>
            <div className="text-xs text-slate-400">Followers</div>
          </div>
          <div className="px-2">
            <div className="font-mono text-lg font-bold tabular-nums text-white">
              {data.following}
            </div>
            <div className="text-xs text-slate-400">Following</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mb-8 w-full max-w-md rounded-xl border border-white/12 bg-white/[0.03] px-4 py-3 text-center">
        <p className="text-xs leading-relaxed text-slate-300">
          {error === 'rate-limited' ? labels.rateLimited : labels.unavailable}
        </p>
        <a
          href="https://github.com/luis-epic"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-block text-xs font-medium text-emerald-300 underline underline-offset-2 hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded"
        >
          {labels.viewOnGitHub}
        </a>
      </div>
    );
  }

  return (
    <div className="mb-8 flex h-12 w-full max-w-md items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-xs text-slate-400">
      {labels.fetching}
    </div>
  );
};

export default StatsWidget;
