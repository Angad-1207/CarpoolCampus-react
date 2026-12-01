import { useState } from 'react';
import { validate, validateField } from '../utils/validation';

/* Simple form state + validation helper used across auth, ride, profile, and review forms */
export function useValidatedForm(initialValues, schema) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    const nextVal = type === 'checkbox' ? checked : value;
    setValues((prev) => {
      const updated = { ...prev, [name]: nextVal };
      if (errors[name] && schema[name]) {
        const msg = validateField(name, updated, schema);
        setErrors((errPrev) => ({ ...errPrev, [name]: msg }));
      }
      return updated;
    });
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (name && schema[name]) {
      const msg = validateField(name, values, schema);
      setErrors((prev) => ({ ...prev, [name]: msg }));
    }
  };

  const handleSubmit = async (e, onValid) => {
    e.preventDefault();
    if (busy) return;
    setBanner('');
    const errs = validate(values, schema);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setBusy(true);
    try {
      await onValid(values);
    } catch (err) {
      setBanner(err && err.message ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return {
    values,
    setValues,
    errors,
    setErrors,
    banner,
    setBanner,
    busy,
    handleChange,
    handleBlur,
    handleSubmit
  };
}
