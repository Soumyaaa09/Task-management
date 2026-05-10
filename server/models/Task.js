import supabase from '../config/db.js';

// Get all tasks for a user
export const getUserTasks = async (userId, filters = {}) => {
  let query = supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId);

  if (filters.status && filters.status !== 'all') {
    query = query.eq('status', filters.status);
  }
  if (filters.priority && filters.priority !== 'all') {
    query = query.eq('priority', filters.priority);
  }
  if (filters.search) {
    query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
  }

  const sortBy = filters.sortBy || 'created_at';
  const order = filters.order === 'asc' ? true : false;
  query = query.order(sortBy, { ascending: order });

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
};

// Get task by ID
export const getTaskById = async (taskId) => {
  if (!taskId) {
    throw new Error('Task ID is required');
  }

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', taskId)
    .single();

  if (error && error.code !== 'PGRST116') throw new Error(error.message);
  return data || null;
};

// Create task
export const createTask = async (taskData) => {
  console.log('Creating task with user_id:', taskData.user_id);
  
  const { data, error } = await supabase
    .from('tasks')
    .insert([taskData])
    .select()
    .single();

  if (error) {
    console.error('Error creating task:', error);
    throw new Error(error.message);
  }
  
  console.log('Task created successfully:', { id: data.id, title: data.title });
  return data;
};

// Update task
export const updateTask = async (taskId, updateData) => {
  if (!taskId) {
    throw new Error('Task ID is required');
  }

  const { data, error } = await supabase
    .from('tasks')
    .update(updateData)
    .eq('id', taskId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

// Delete task
export const deleteTask = async (taskId) => {
  if (!taskId) {
    throw new Error('Task ID is required');
  }

  const { data, error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId);

  if (error) throw new Error(error.message);
  return data;
};
