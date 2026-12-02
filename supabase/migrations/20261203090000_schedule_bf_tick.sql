-- Run escalation every minute inside the database (replaces Lovable's HTTP scheduler).
-- bf_tick() is SECURITY DEFINER and owned by postgres; the job runs as postgres.
-- cron.schedule with a job name updates the existing job, so this is safe to re-run.
CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule('bf-tick', '* * * * *', $$SELECT public.bf_tick()$$);
