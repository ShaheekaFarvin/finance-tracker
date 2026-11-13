const initialsOf = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

// Profile photo if the user has one, otherwise their initials
export default function Avatar({ user, small = false }) {
  return (
    <span className={`avatar ${small ? 'avatar-sm' : ''}`}>
      {user?.avatar ? <img src={user.avatar} alt={user.name || 'Profile'} /> : initialsOf(user?.name)}
    </span>
  );
}