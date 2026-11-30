update public.business_settings
set instagram_handle = 'labarber_studio',
    updated_at = timezone('utc', now())
where id = true
  and lower(regexp_replace(trim(instagram_handle), '^@', '')) in ('', 'labarber.studio');
