-- Corrige microcopys visibles detectados en la auditoría SEO.
update public.services
set name = 'Corte de pelo, barba y cejas',
    updated_at = timezone('utc', now())
where lower(trim(name)) = 'corte de pelo , barba y cejas';

update public.services
set name = regexp_replace(name, 'colorimetria', 'colorimetría', 'gi'),
    description = regexp_replace(coalesce(description, ''), 'colorimetria', 'colorimetría', 'gi'),
    updated_at = timezone('utc', now())
where name ~* 'colorimetria' or coalesce(description, '') ~* 'colorimetria';
