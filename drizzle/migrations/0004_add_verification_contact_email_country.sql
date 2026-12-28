ALTER TABLE public.profiles ADD COLUMN contact_email text NOT NULL DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN country text NOT NULL DEFAULT '';
UPDATE public.profiles SET contact_email = email WHERE contact_email = '';
COMMENT ON COLUMN public.profiles.contact_email IS 'Email the researcher asks to be contacted at; entered on the verification form.';
COMMENT ON COLUMN public.profiles.country IS 'Country where the research work takes place; entered on the verification form.';