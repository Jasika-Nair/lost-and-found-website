import InputField from '../common/InputField.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import Button from '../common/Button.jsx';
import { useForm, required } from '../../utils/hooks.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function RegisterForm() {
  const { register } = useAuth();
  const form = useForm({ name: '', email: '', studentId: '', password: '', confirm: '' });
  const check = (v) => {
    const errors = required(v, { name: 'Name', email: 'Email', studentId: 'Student ID', password: 'Password', confirm: 'Password confirmation' });
    if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.email = 'Enter a valid email address';
    if (!errors.password && (v.password.length < 8 || !/[a-z]/i.test(v.password) || !/\d/.test(v.password))) errors.password = 'Use at least 8 characters with a letter and a number';
    if (!errors.confirm && v.password !== v.confirm) errors.confirm = 'Passwords do not match';
    return errors;
  };
  return (
    <form onSubmit={form.submit(({ confirm, ...values }) => register(values), check)} noValidate>
      <ErrorMessage message={form.error} />
      <InputField label="Full name" autoComplete="name" required {...form.bind('name')} />
      <InputField label="Email" type="email" autoComplete="email" required {...form.bind('email')} />
      <InputField label="Student ID" required placeholder="MCA001" {...form.bind('studentId')} />
      <InputField label="Password" type="password" autoComplete="new-password" required hint="At least 8 characters with a letter and a number" {...form.bind('password')} />
      <InputField label="Confirm password" type="password" autoComplete="new-password" required {...form.bind('confirm')} />
      <Button type="submit" busy={form.busy} className="w-100 btn-lg">Create account</Button>
    </form>
  );
}
