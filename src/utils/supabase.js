import { createClient } from '@supabase/supabase-js';
export const supabase = createClient(
  'https://dbbxnhsryylmmndlpzfq.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRiYnhuaHNyeXlsbW1uZGxwemZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1MDIzODgsImV4cCI6MjA4OTA3ODM4OH0.94WLGCYCRnqCtPiX1SSgfoqHgtacEpUSEfpjOsD0do0'
);
