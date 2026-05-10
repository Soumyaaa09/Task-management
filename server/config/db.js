import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export const connectDB = async () => {
  try {
    console.log('Connecting to Supabase...');
    // Simple query to check connection
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (error && error.code !== 'PGRST116') {
      throw error;
    }
    console.log('✅ Supabase Connected successfully');
  } catch (error) {
    console.error(`❌ Supabase Connection Error: ${error?.message || 'Unknown error'}`);
    // Don't exit - continue anyway, connection might work for actual queries
  }
};

export default supabase;
