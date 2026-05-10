import bcrypt from 'bcryptjs';
import supabase from '../config/db.js';

// Hash password
export const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

// Compare password
export const comparePassword = async (enteredPassword, hashedPassword) => {
  return await bcrypt.compare(enteredPassword, hashedPassword);
};

// Create user
export const createUser = async (name, email, password) => {
  const hashedPassword = await hashPassword(password);
  console.log('Creating user:', { name, email });
  
  const { data, error } = await supabase
    .from('users')
    .insert([{ name, email, password: hashedPassword }])
    .select()
    .single();

  if (error) {
    console.error('Error creating user:', error);
    throw new Error(error.message);
  }
  
  console.log('User created successfully:', { id: data.id, name: data.name, email: data.email });
  return data;
};

// Find user by email
export const findUserByEmail = async (email) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  if (error && error.code !== 'PGRST116') throw new Error(error.message);
  return data || null;
};

// Find user by ID
export const findUserById = async (id) => {
  const { data, error } = await supabase
    .from('users')
    .select('id, name, email, avatar, created_at')
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') throw new Error(error.message);
  return data || null;
};

// Find user with password
export const findUserByEmailWithPassword = async (email) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  if (error && error.code !== 'PGRST116') throw new Error(error.message);
  return data || null;
};
