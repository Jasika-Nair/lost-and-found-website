import { Link, useLocation } from 'react-router-dom';
import RegisterForm from '../components/forms/RegisterForm.jsx';

export default function Register() {
  const { state } = useLocation();
  return (
    <div className="container section auth">
      <div className="panel">
        <h1>Create your account</h1>
        <RegisterForm />
        <p className="mt-3 mb-0">Already registered? <Link to="/login" state={state}>Log in</Link></p>
      </div>
    </div>
  );
}
