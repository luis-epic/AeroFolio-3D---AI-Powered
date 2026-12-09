import { useEffect, useState } from 'react';
import {
  fetchGitHubProfile,
  type GitHubFailureReason,
  type GitHubProfile,
} from '../services/githubService';

export interface UseGitHubProfileResult {
  profile: GitHubProfile | null;
  error: GitHubFailureReason | null;
}

/**
 * Lazily fetches a GitHub profile once `enabled` becomes true, caching the outcome
 * across re-renders and cancelling stale requests on unmount.
 */
export function useGitHubProfile(username: string, enabled: boolean): UseGitHubProfileResult {
  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [error, setError] = useState<GitHubFailureReason | null>(null);

  useEffect(() => {
    if (!enabled || profile || error) return;
    let cancelled = false;

    fetchGitHubProfile(username).then((result) => {
      if (cancelled) return;
      if (result.status === 'success') {
        setProfile(result.profile);
        setError(null);
      } else {
        setError(result.reason);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [enabled, username, profile, error]);

  return { profile, error };
}
