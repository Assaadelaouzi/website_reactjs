import { useState, useEffect } from 'react';
import API from '../../api';

export default function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');

  const fetchEmployees = async () => {
    const res = await API.get('/employees');
    setEmployees(res.data);
  };

  useEffect(() => { fetchEmployees(); }, []);

  const addEmployee = async () => {
    await API.post('/employees', { name, role });
    setName(''); setRole('');
    fetchEmployees();
  };

  const deleteEmployee = async (id) => {
    await API.delete(`/employees/${id}`);
    fetchEmployees();
  };

  return (
    <div>
      <h1>Employees</h1>
      <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
      <input placeholder="Role" value={role} onChange={e => setRole(e.target.value)} />
      <button onClick={addEmployee}>Add</button>

      {employees.map(emp => (
        <div key={emp.id}>
          {emp.name} - {emp.role} <button onClick={() => deleteEmployee(emp.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}
