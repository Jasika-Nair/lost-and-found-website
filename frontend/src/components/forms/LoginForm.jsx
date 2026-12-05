import InputField from '../common/InputField.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import Button from '../common/Button.jsx';
import { useForm, required } from '../../utils/hooks.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function LoginForm() {
  const { login, config } = useAuth();
  const form = useForm({ email: '', password: '' });
  return (
    <form onSubmit={form.submit(login, (v) => required(v, { email: 'Email', password: 'Password' }))} noValidate>
      <ErrorMessage message={form.error} />
      <InputField label="Email" type="email" autoComplete="email" required {...form.bind('email')} />
      <InputField label="Password" type="password" autoComplete="current-password" required {...form.bind('password')} />
      <Button type="submit" busy={form.busy} className="w-100 btn-lg">Log in</Button>
      <p className="form-text mt-3">Forgot your password? Contact the administrator{config.contact.email ? ` at ${config.contact.email}` : ''}.</p>
    </form>
  );
}
