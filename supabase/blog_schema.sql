-- =====================================================================
-- BamietechDev Blog & CMS Schema (Supabase PostgreSQL + Strict RLS)
-- Run this once in your Supabase Dashboard -> SQL Editor -> New Query
-- =====================================================================

-- 1. Authorized Admin Emails Table
CREATE TABLE IF NOT EXISTS public.blog_admins (
    email TEXT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed your primary admin email (add more if needed)
INSERT INTO public.blog_admins (email)
VALUES ('bamiebot@gmail.com'), ('ibamidele029@gmail.com')
ON CONFLICT (email) DO NOTHING;

ALTER TABLE public.blog_admins ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow user to verify own admin row" ON public.blog_admins;
CREATE POLICY "Allow user to verify own admin row"
    ON public.blog_admins
    FOR SELECT
    TO authenticated
    USING (LOWER(email) = LOWER(auth.jwt() ->> 'email'));

-- Helper function for RLS checks
CREATE OR REPLACE FUNCTION public.is_blog_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.blog_admins
        WHERE LOWER(email) = LOWER(auth.jwt() ->> 'email')
    );
$$;

-- 2. Blog Posts Table
CREATE TABLE IF NOT EXISTS public.blog_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL DEFAULT '',
    content_html TEXT NOT NULL DEFAULT '',
    cover_image TEXT NOT NULL DEFAULT '',
    cover_alt TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'Engineering',
    tags TEXT[] NOT NULL DEFAULT '{}',
    project_name TEXT NOT NULL DEFAULT '',
    project_url TEXT NOT NULL DEFAULT '',
    reading_minutes INTEGER NOT NULL DEFAULT 3,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_status_published
    ON public.blog_posts (status, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_blog_posts_slug
    ON public.blog_posts (slug);

-- Auto-update updated_at and published_at
CREATE OR REPLACE FUNCTION public.touch_blog_post_timestamps()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    IF NEW.status = 'published' AND NEW.published_at IS NULL THEN
        NEW.published_at = NOW();
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_blog_posts_timestamps ON public.blog_posts;
CREATE TRIGGER trg_blog_posts_timestamps
    BEFORE INSERT OR UPDATE ON public.blog_posts
    FOR EACH ROW
    EXECUTE FUNCTION public.touch_blog_post_timestamps();

-- 3. Strict Row-Level Security (RLS)
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published posts" ON public.blog_posts;
CREATE POLICY "Public can read published posts"
    ON public.blog_posts
    FOR SELECT
    TO anon, authenticated
    USING (status = 'published' OR public.is_blog_admin());

DROP POLICY IF EXISTS "Admins can insert posts" ON public.blog_posts;
CREATE POLICY "Admins can insert posts"
    ON public.blog_posts
    FOR INSERT
    TO authenticated
    WITH CHECK (public.is_blog_admin());

DROP POLICY IF EXISTS "Admins can update posts" ON public.blog_posts;
CREATE POLICY "Admins can update posts"
    ON public.blog_posts
    FOR UPDATE
    TO authenticated
    USING (public.is_blog_admin())
    WITH CHECK (public.is_blog_admin());

DROP POLICY IF EXISTS "Admins can delete posts" ON public.blog_posts;
CREATE POLICY "Admins can delete posts"
    ON public.blog_posts
    FOR DELETE
    TO authenticated
    USING (public.is_blog_admin());

-- 4. Explicit role grants (required on newer Supabase projects with publishable keys)
ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS views BIGINT NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.increment_post_views(post_slug TEXT)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    updated_views BIGINT;
BEGIN
    UPDATE public.blog_posts
    SET views = COALESCE(views, 0) + 1
    WHERE slug = post_slug AND status = 'published'
    RETURNING views INTO updated_views;
    RETURN COALESCE(updated_views, 0);
END;
$$;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.blog_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_posts TO authenticated;
GRANT SELECT ON public.blog_admins TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_blog_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_post_views(TEXT) TO anon, authenticated;
