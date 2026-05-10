import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { taskService } from '../services/taskService';
import { getErrorMessage } from '../utils/helpers';
import TaskForm from '../components/TaskForm';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

const EditTask = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await taskService.getById(id);
        setTask(data);
      } catch (err) {
        toast.error(getErrorMessage(err));
        navigate('/dashboard');
      } finally {
        setFetching(false);
      }
    };
    load();
  }, [id, navigate]);

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      await taskService.update(id, data);
      toast.success('Task updated!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (fetching) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <Loader size={32} />
    </div>
  );

  return (
    <div>
      <Navbar title="Edit Task" />
      <div style={{ maxWidth: 600 }}>
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
          padding: 32,
        }}>
          {task && (
            <TaskForm
              initialValues={task}
              onSubmit={handleSubmit}
              loading={saving}
              submitLabel="Save Changes"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default EditTask;
