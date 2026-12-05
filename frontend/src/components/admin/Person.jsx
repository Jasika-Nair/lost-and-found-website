export default function Person({ user, phone }) {
  if (!user) return 'Unknown user';
  return (
    <>
      {user.name}{user.studentId ? ` (${user.studentId})` : ''}<br />
      <a href={`mailto:${user.email}`}>{user.email}</a>
      {phone && <><br /><a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a></>}
    </>
  );
}
