import { Link, useLocation } from 'react-router-dom';
import LoginForm from '../components/forms/LoginForm.jsx';

export default function Login() {
  const { state } = useLocation();
  return (
    <div className="container section auth">
      <div className="panel">
        <h1>Welcome back</h1>
        {state?.from && <p className="callout">Please log in to continue.</p>}
        <LoginForm />
        <p className="mb-0">New here? <Link to="/register" state={state}>Create an account</Link></p>
      </div>
    </div>
  );
}
