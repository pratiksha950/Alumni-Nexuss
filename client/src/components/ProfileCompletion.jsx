
import { useMemo } from 'react';
import { Link } from 'react-router-dom';

const calculateProfileCompletion = (profile = {}) => {
  const fields = [
    Boolean(profile.fullName?.trim()),
    Boolean(profile.email?.trim()),
    Boolean(profile.mobile?.trim()),
    Boolean(profile.headline?.trim()),
    Boolean(profile.about?.trim()),
    Boolean(profile.city?.trim()),
    Boolean(profile.state?.trim()),
    Boolean(profile.country?.trim()),
    Boolean(profile.photo),
    Boolean(profile.education?.length),
    Boolean(profile.skills?.length),
    Boolean(profile.projects?.length),
    Boolean(profile.resume),
    Boolean(profile.linkedin || profile.github),
    Boolean(profile.certifications?.length),
  ];

  const completed = fields.filter(Boolean).length;

  return Math.round((completed / fields.length) * 100);
};

const ProfileCompletion = ({
  profile = {},
  loading = false,
  variant = 'default',
}) => {
  const percentage = useMemo(
    () => calculateProfileCompletion(profile),
    [profile]
  );

  if (variant === 'compact') {
    return (
      <div className="w-full">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-700">
            Profile completion
          </span>

          <span className="text-sm font-bold text-sky-700">
            {loading ? '...' : `${percentage}%`}
          </span>
        </div>

        <div
          className="h-2.5 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label="Profile completion"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-sky-600 transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <section className="an-completion-card">
      <div className="an-completion-copy">
        <p className="an-eyebrow">Your profile</p>
        <h3>{loading ? 'Checking your profile' : percentage === 100 ? 'You’re all set' : 'Make your profile stand out'}</h3>
        <p>
          {loading
            ? 'Loading your profile information...'
            : percentage === 100
              ? 'Your profile is complete and ready to help you connect.'
              : 'Add your experience, skills, and education to help alumni find the right ways to support you.'}
        </p>
        {!loading && percentage < 100 && (
          <Link to="/student/profile" className="an-completion-link">
            Complete your profile <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      <div
        className="an-completion-ring"
        role="progressbar"
        aria-label="Profile completeness"
        aria-valuenow={loading ? 0 : percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{ '--an-progress': `${loading ? 0 : percentage}%` }}
      >
        <div><strong>{loading ? '—' : `${percentage}%`}</strong><span>complete</span></div>
      </div>
    </section>
  );
};

export default ProfileCompletion;
