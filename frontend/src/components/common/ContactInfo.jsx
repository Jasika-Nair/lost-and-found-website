export default function ContactInfo({ contact = {} }) {
  return (
    <address className="mb-0">
      {contact.office && <div>{contact.office}</div>}
      {contact.email && <div><a href={`mailto:${contact.email}`}>{contact.email}</a></div>}
      {contact.phone && <div><a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a></div>}
      {contact.hours && <div>{contact.hours}</div>}
    </address>
  );
}
