import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FieldInput, FieldSelect, FormErrorBanner } from '../components/FormFields';
import { profVehicle, useApp, vehLabel } from '../context/AppContext';
import { CORRIDOR, DEPARTMENTS, YEARS } from '../data/seedData';
import { initials } from '../utils/helpers';
import { useValidatedForm } from '../hooks/useForm';
import { minLength, phone10, required } from '../utils/validation';

function ProfileForm({ user }) {
  const { updateProfile, notify } = useApp();
  const pv = profVehicle(user);
  const sid = user.studentId || user.roll || '';

  const schema = {
    name: [minLength(2, 'Please enter your full name.')],
    studentId: [required('Roll number')],
    phone: [required('Phone number'), phone10],
    vehicleModel: [minLength(2, 'Enter your vehicle model.')],
    plate: [minLength(4, 'Enter your registration plate.')]
  };

  const { values, errors, banner, busy, handleChange, handleBlur, handleSubmit } = useValidatedForm(
    {
      name: user.name || '',
      studentId: sid,
      dept: DEPARTMENTS.includes(user.dept) ? user.dept : DEPARTMENTS[0],
      year: YEARS.includes(user.year) ? user.year : YEARS[0],
      phone: user.phone || '',
      vehicleModel: pv.model,
      plate: pv.plate
    },
    schema
  );

  return (
    <div className="search-card">
      <h2 style={{ fontSize: '1.7rem' }}>Edit University Profile &amp; Vehicle</h2>
      <p className="prof-sub">Keep your verified contact and vehicle plate up-to-date.</p>
      <FormErrorBanner message={banner} />
      <form
        id="profile-form"
        noValidate
        onSubmit={(e) =>
          handleSubmit(e, (v) => {
            updateProfile(v);
            notify('Profile updated successfully!');
          })
        }
      >
        <div className="form-row">
          <FieldInput
            id="edit-name"
            name="name"
            label="Full Name"
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.name}
          />
          <div className="form-group">
            <label className="form-label" htmlFor="edit-email">
              University Email (Read-only)
            </label>
            <input
              type="email"
              id="edit-email"
              className="form-control"
              value={user.email}
              readOnly
              style={{ background: 'var(--surface-hover)' }}
            />
          </div>
        </div>

        <div className="form-row">
          <FieldInput
            id="edit-roll"
            name="studentId"
            label="University Roll Number"
            value={values.studentId}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.studentId}
          />
          <FieldSelect
            id="edit-dept"
            name="dept"
            label="Academic Department"
            options={DEPARTMENTS}
            value={values.dept}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <FieldSelect
            id="edit-year"
            name="year"
            label="Academic Year"
            options={YEARS}
            value={values.year}
            onChange={handleChange}
          />
          <FieldInput
            id="edit-phone"
            name="phone"
            type="tel"
            label="WhatsApp Contact Number"
            placeholder="98xxxxxxxx"
            value={values.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.phone}
          />
        </div>

        <h3 className="prof-sec">Vehicle Specifications</h3>
        <div className="form-row">
          <FieldInput
            id="edit-vmodel"
            name="vehicleModel"
            label="Vehicle Model"
            placeholder="e.g. Hyundai i20"
            value={values.vehicleModel}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.vehicleModel}
          />
          <FieldInput
            id="edit-plate"
            name="plate"
            label="Registration Number Plate"
            placeholder="e.g. CH 01 AB 1234"
            value={values.plate}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.plate}
          />
        </div>

        <button
          type="submit"
          className={`btn btn-primary${busy ? ' is-loading' : ''}`}
          disabled={busy}
        >
          {busy ? (
            <>
              <i className="fa-solid fa-spinner fa-spin"></i> Saving...
            </>
          ) : (
            <>
              <i className="fa-solid fa-floppy-disk"></i> Save Changes to Profile
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  const { user, logout, openModal, notify } = useApp();
  const navigate = useNavigate();

  if (!user) {
    return (
      <main id="view-profile" className="view-section active">
        <div className="container">
          <div className="guest-prompt">
            <i className="fa-solid fa-user-lock"></i>
            <h3>Sign in to view your profile</h3>
            <p>
              Log in with your Chitkara University email to see your commuter pass and update your
              details, or create a new account.
            </p>
            <div className="guest-btns">
              <button type="button" className="btn btn-primary" onClick={() => openModal('login')}>
                Login
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => openModal('signup')}
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const ve = vehLabel(user);

  return (
    <main id="view-profile" className="view-section active">
      <div className="container">
        <div id="profile-authed" className="profile-layout">
          <aside id="profile-card">
            <div className="id-card">
              <div className="id-card-top">CHITKARA UNIVERSITY &bull; VERIFIED COMMUTER PASS</div>
              <div className="id-card-body">
                <div className="id-avatar" id="prof-avatar">
                  {initials(user.name)}
                </div>
                <h3 className="id-name" id="prof-name-display">
                  {user.name}
                </h3>
                <p className="id-roll" id="prof-roll-display">
                  ROLL NO: {user.studentId || user.roll || '-'}
                </p>
                <span className="badge badge-success">
                  <i className="fa-solid fa-circle-check"></i> Verified Student
                </span>
                <div className="id-rows">
                  <div>
                    <span>University Email:</span>
                    <b id="prof-email-display">{user.email}</b>
                  </div>
                  <div>
                    <span>Branch / Dept:</span>
                    <b id="prof-dept-display">{user.dept || '-'}</b>
                  </div>
                  <div>
                    <span>Daily Highway Corridor:</span>
                    <b>{CORRIDOR}</b>
                  </div>
                  <div>
                    <span>Registered Vehicle:</span>
                    <b id="prof-vehicle-display">{ve || '-'}</b>
                  </div>
                </div>
                <button
                  type="button"
                  className="id-signout"
                  onClick={() => {
                    logout();
                    notify('Signed out successfully');
                    navigate('/');
                  }}
                >
                  <i className="fa-solid fa-right-from-bracket"></i> Sign Out
                </button>
              </div>
            </div>
          </aside>

          <ProfileForm key={user.email} user={user} />
        </div>
      </div>
    </main>
  );
}
