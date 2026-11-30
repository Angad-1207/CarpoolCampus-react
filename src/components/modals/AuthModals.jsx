import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { DEPARTMENTS, YEARS } from '../../data/seedData';
import { passScore } from '../../utils/helpers';
import { useValidatedForm } from '../../utils/useForm';
import {
  chitkaraEmail,
  emailRule,
  matchesField,
  minLength,
  phone10,
  required
} from '../../utils/validation';
import { FieldInput, FieldPassword, FieldSelect, FormErrorBanner } from '../FormFields';

export function LoginModal() {
  const { login, closeModal, openModal, notify } = useApp();
  const navigate = useNavigate();

  const schema = {
    email: [required('University mailbox'), emailRule, chitkaraEmail],
    password: [required('Password')]
  };

  const { values, errors, banner, busy, handleChange, handleBlur, handleSubmit } = useValidatedForm(
    { email: '', password: '' },
    schema
  );

  return (
    <>
      <h3 style={{ marginBottom: '6px' }}>
        <i className="fa-solid fa-lock" style={{ color: 'var(--primary)' }}></i> Student Sign In
      </h3>
      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
        Sign in with your Chitkara University email to continue.
      </p>
      <FormErrorBanner message={banner} />
      <form
        noValidate
        onSubmit={(e) =>
          handleSubmit(e, (v) => {
            const u = login(v.email, v.password);
            closeModal();
            notify(`Welcome back, ${u.name}!`);
            navigate('/dashboard');
          })
        }
      >
        <FieldInput
          id="input-login-email"
          name="email"
          type="email"
          label="University Mailbox"
          placeholder="you@chitkara.edu.in"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.email}
        />
        <FieldPassword
          id="input-login-pass"
          name="password"
          label="Password"
          placeholder="••••••••"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button type="button" className="btn btn-secondary" onClick={closeModal}>
            Cancel
          </button>
          <button
            type="submit"
            className={`btn btn-primary${busy ? ' is-loading' : ''}`}
            disabled={busy}
          >
            {busy ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i> Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </div>
      </form>
      <div className="modal-switch">
        New to CarpoolCampus?{' '}
        <a onClick={() => openModal('signup')}>Create an account</a>
      </div>
    </>
  );
}

export function SignupModal() {
  const { signup, closeModal, openModal, notify } = useApp();
  const navigate = useNavigate();

  const schema = {
    name: [minLength(2, 'Please enter your full name.')],
    email: [required('University email'), emailRule, chitkaraEmail],
    studentId: [required('Student ID')],
    phone: [required('Phone number'), phone10],
    password: [required('Password'), minLength(8, 'Password must be at least 8 characters.')],
    password2: [required('Confirm password'), matchesField('password', 'Passwords do not match.')]
  };

  const { values, errors, banner, busy, handleChange, handleBlur, handleSubmit } = useValidatedForm(
    {
      name: '',
      email: '',
      studentId: '',
      dept: DEPARTMENTS[0],
      year: YEARS[0],
      phone: '',
      password: '',
      password2: ''
    },
    schema
  );

  const score = values.password ? passScore(values.password) : 0;
  const strengthLabel = [
    'Use 8+ characters with letters, numbers & symbols',
    'Weak',
    'Fair',
    'Good',
    'Strong'
  ][score];

  return (
    <>
      <h3 style={{ marginBottom: '6px' }}>
        <i className="fa-solid fa-user-plus" style={{ color: 'var(--primary)' }}></i> Create your account
      </h3>
      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
        Sign up with your university details to start riding.
      </p>
      <FormErrorBanner message={banner} />
      <form
        autoComplete="off"
        noValidate
        onSubmit={(e) =>
          handleSubmit(e, (v) => {
            const u = signup(v);
            closeModal();
            notify(`Account created. Welcome, ${u.name}!`);
            navigate('/profile');
          })
        }
      >
        <FieldInput
          id="su-name"
          name="name"
          label="Full Name"
          placeholder="e.g. Angad Singh"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.name}
        />
        <div className="form-row">
          <FieldInput
            id="su-email"
            name="email"
            type="email"
            label="University Email"
            placeholder="you@chitkara.edu.in"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.email}
          />
          <FieldInput
            id="su-id"
            name="studentId"
            label="Student ID"
            placeholder="CU21CSE1042"
            value={values.studentId}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.studentId}
          />
        </div>
        <div className="form-row">
          <FieldSelect
            id="su-dept"
            name="dept"
            label="Department"
            options={DEPARTMENTS}
            value={values.dept}
            onChange={handleChange}
          />
          <FieldSelect
            id="su-year"
            name="year"
            label="Year"
            options={YEARS}
            value={values.year}
            onChange={handleChange}
          />
        </div>
        <FieldInput
          id="su-phone"
          name="phone"
          type="tel"
          label="Phone Number"
          placeholder="98xxxxxxxx"
          value={values.phone}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.phone}
        />
        <div className="form-row">
          <FieldPassword
            id="su-pass"
            name="password"
            label="Password"
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.password}
            extra={
              <>
                <div className={`strength-bars${score ? ` s${score}` : ''}`} id="strength-bars">
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <div className="strength-text" id="strength-text">
                  {strengthLabel}
                </div>
              </>
            }
          />
          <FieldPassword
            id="su-pass2"
            name="password2"
            label="Confirm Password"
            value={values.password2}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.password2}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button type="button" className="btn btn-secondary" onClick={closeModal}>
            Cancel
          </button>
          <button
            type="submit"
            className={`btn btn-primary${busy ? ' is-loading' : ''}`}
            disabled={busy}
          >
            {busy ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i> Creating...
              </>
            ) : (
              <>
                <i className="fa-solid fa-user-check"></i> Create Account
              </>
            )}
          </button>
        </div>
      </form>
      <div className="modal-switch">
        Already have an account? <a onClick={() => openModal('login')}>Log in</a>
      </div>
    </>
  );
}
