import {
  BadgeCheck,
  Briefcase,
  CalendarDays,
  ChartColumn,
  ClipboardList,
  Sparkles,
  UsersRound,
} from 'lucide-react';

const iconForLabel = (label) => {
  const props = { size: 17, strokeWidth: 1.8 };
  if (/opportunit|role/i.test(label)) return <Briefcase {...props} />;
  if (/alumni|member|student/i.test(label)) return <UsersRound {...props} />;
  if (/session|booking|mentorship/i.test(label)) return <CalendarDays {...props} />;
  if (/referral|verification/i.test(label)) return <ClipboardList {...props} />;
  if (/report|insight/i.test(label)) return <ChartColumn {...props} />;
  if (/verified|approved/i.test(label)) return <BadgeCheck {...props} />;
  return <Sparkles {...props} />;
};

const StatCard = ({ label, title, value, detail, change, icon, trend }) => {
  return (
    <article className="an-stat-card">
      <div className="an-stat-card-header">
        <p className="an-stat-card-label">{label || title}</p>
        {icon && (
          <span className="an-stat-card-icon" aria-hidden="true">
            {iconForLabel(label || title || '')}
          </span>
        )}
      </div>
      <div className="an-stat-card-value">{value ?? '—'}</div>
      {(detail || change || trend) && (
        <p className="an-stat-card-detail">{detail || change || trend}</p>
      )}
    </article>
  );
};

export default StatCard;
