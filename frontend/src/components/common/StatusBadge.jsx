const StatusBadge = ({ status }) => {
  const map = {
    pending: 'badge-pending',
    confirmed: 'badge-confirmed',
    completed: 'badge-completed',
    cancelled: 'badge-cancelled',
    'no-show': 'bg-gray-100 text-gray-700 badge',
    active: 'bg-green-100 text-green-800 badge',
    inactive: 'bg-red-100 text-red-800 badge',
  };
  const cls = map[status] || 'badge bg-gray-100 text-gray-700';
  return <span className={cls}>{status?.replace('-', ' ')}</span>;
};

export default StatusBadge;
