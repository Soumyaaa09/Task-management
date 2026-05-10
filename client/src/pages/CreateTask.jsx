import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { taskService } from '../services/taskService';
import { getErrorMessage } from '../utils/helpers';
import TaskForm from '../components/TaskForm';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

const CreateTask = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      await taskService.create(data);
      toast.success('Task created!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar title="New Task" />
      <div style={{ maxWidth: 600 }}>
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
          padding: 32,
        }}>
          <TaskForm onSubmit={handleSubmit} loading={loading} submitLabel="Create Task" />
        </div>
      </div>
    </div>
  );
};

export default CreateTask;
