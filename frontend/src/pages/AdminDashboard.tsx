import './RegisterPage.css';
import './AdminDashboard.css';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { createTeamMember, getTeam } from '../api/userApi';
import type { NewTeamMember, TeamMember, TeamRole } from '../types/user';

const emptyForm: NewTeamMember = {
  firstname: '',
  lastname: '',
  email: '',
  username: '',
  password: '',
  role: 'Technician',
};

export default function AdminDashboard() {
  const [form, setForm] = useState<NewTeamMember>(emptyForm);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [listError, setListError] = useState('');

  const loadTeam = useCallback(async () => {
    try {
      setTeam(await getTeam());
      setListError('');
    } catch {
      setListError('Could not load the accounts. Refresh the page to try again.');
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadTeam();
  }, [loadTeam]);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      await createTeamMember(form);
      setSuccessMessage(`${form.role} account created for ${form.email}`);
      setForm({ ...emptyForm, role: form.role });
      await loadTeam();
    } catch (error: unknown) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
      setErrorMessage(message ?? 'Could not create the account. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className='admin-page'>
      <h1>Team Accounts</h1>
      <p className='admin-subtitle'>Create accounts for staff and technicians. Customers sign up themselves.</p>

      <div className='admin-grid'>
        <section className='admin-card'>
          <h2>New account</h2>

          <form onSubmit={handleSubmit}>
            <div className='form-group'>
              <label htmlFor='role'>Role</label>
              <select
                id='role'
                className='admin-select'
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as TeamRole })}
              >
                <option value='Technician'>Technician</option>
                <option value='Staff'>Staff</option>
              </select>
            </div>

            <div className='name-row'>
              <div className='form-group'>
                <label htmlFor='firstname'>First Name</label>
                <input id='firstname' name='firstname' value={form.firstname} onChange={handleChange} required />
              </div>
              <div className='form-group'>
                <label htmlFor='lastname'>Last Name</label>
                <input id='lastname' name='lastname' value={form.lastname} onChange={handleChange} required />
              </div>
            </div>

            <div className='form-group'>
              <label htmlFor='email'>Email</label>
              <input type='email' id='email' name='email' value={form.email} onChange={handleChange} required />
            </div>

            <div className='form-group'>
              <label htmlFor='username'>Username</label>
              <input id='username' name='username' value={form.username} onChange={handleChange} autoComplete='off' required />
            </div>

            <div className='form-group'>
              <label htmlFor='password'>Password</label>
              <input type='password' id='password' name='password' value={form.password} onChange={handleChange} autoComplete='new-password' minLength={8} required />
              <small>At least 8 characters</small>
            </div>

            {successMessage && <div className='success-message' role='status'>{successMessage}</div>}
            {errorMessage && <div className='error-message' role='alert'>{errorMessage}</div>}

            <button className='register-button' type='submit' disabled={saving}>
              {saving ? 'Creating...' : 'Create account'}
            </button>
          </form>
        </section>

        <section className='admin-card'>
          <h2>Staff and technicians</h2>
          {listError && <div className='error-message' role='alert'>{listError}</div>}
          {!listError && team.length === 0 && <p>No staff or technician accounts yet.</p>}
          {team.length > 0 && (
            <table className='admin-table'>
              <thead>
                <tr><th>Name</th><th>Email</th><th>Role</th></tr>
              </thead>
              <tbody>
                {team.map((member) => (
                  <tr key={member.id}>
                    <td>{member.FirstName} {member.LastName}</td>
                    <td>{member.Email}</td>
                    <td>{member.Role.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}
