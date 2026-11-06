const Avatar = ({ name = '', src, size = 'md', className = '' }) => {
  const sizeMap = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-20 h-20 text-2xl',
  };
  const initials = name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-teal-500', 'bg-orange-500', 'bg-pink-500'];
  const colorIdx = name.charCodeAt(0) % colors.length;

  if (src) {
    return <img src={src} alt={name} className={`${sizeMap[size]} rounded-full object-cover ring-2 ring-white ${className}`} />;
  }
  return (
    <div className={`${sizeMap[size]} ${colors[colorIdx]} rounded-full flex items-center justify-center text-white font-semibold shrink-0 ${className}`}>
      {initials || '?'}
    </div>
  );
};

export default Avatar;
