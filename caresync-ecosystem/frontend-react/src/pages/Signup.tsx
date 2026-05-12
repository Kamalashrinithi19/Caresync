import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/AuthService';

const Signup: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('PATIENT');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!name || name.length < 3) {
      setError('Name must be at least 3 characters.');
      return;
    }
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (role === 'DOCTOR' && !licenseNumber) {
      setError('Doctors must provide a license number.');
      return;
    }

    try {
      await register(name, email, password, role, licenseNumber);
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed.');
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-card auth-card">
        <h1 className="soft-gradient-text">Join CareSync</h1>
        <p className="subtitle">Secure clinical collaboration starts here</p>

        <form onSubmit={handleSignup}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>

          <div className="form-group">
            <label>I am a...</label>
            <div className="role-selector">
              <button 
                type="button" 
                className={role === 'PATIENT' ? 'role-btn active' : 'role-btn'}
                onClick={() => setRole('PATIENT')}
              >Patient</button>
              <button 
                type="button" 
                className={role === 'DOCTOR' ? 'role-btn active' : 'role-btn'}
                onClick={() => setRole('DOCTOR')}
              >Doctor</button>
            </div>
          </div>

          {role === 'DOCTOR' && (
            <div className="form-group">
              <label>License Number</label>
              <input type="text" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} placeholder="License ID" />
            </div>
          )}

          {error && <div className="error-msg">{error}</div>}

          <button type="submit" className="button-primary block-btn"> Create Account </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
