-- =============================================
-- AI相談マッチング Supabase スキーマ
-- Supabase Dashboard > SQL Editor に貼り付けて実行
-- =============================================

-- 1. ユーザープロフィール（auth.usersと連動）
CREATE TABLE IF NOT EXISTS public.profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  role       TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'consultant')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. コンサルタントプロフィール
CREATE TABLE IF NOT EXISTS public.consultants (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  name_kana    TEXT,
  initials     TEXT NOT NULL,
  avatar_color TEXT NOT NULL DEFAULT 'bg-blue-500',
  level        TEXT NOT NULL DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'both')),
  bio          TEXT NOT NULL DEFAULT '',
  background   TEXT NOT NULL DEFAULT '',
  rating       NUMERIC(3,2) DEFAULT 5.0,
  review_count INT DEFAULT 0,
  is_popular   BOOLEAN DEFAULT FALSE,
  is_new       BOOLEAN DEFAULT TRUE,
  is_approved  BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 専門カテゴリ（多対多）
CREATE TABLE IF NOT EXISTS public.consultant_specialties (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultant_id UUID NOT NULL REFERENCES public.consultants(id) ON DELETE CASCADE,
  category_id   TEXT NOT NULL,
  UNIQUE (consultant_id, category_id)
);

-- 4. 相談メニュー（30分・60分の価格設定）
CREATE TABLE IF NOT EXISTS public.consultation_menus (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultant_id UUID NOT NULL REFERENCES public.consultants(id) ON DELETE CASCADE,
  duration      INT NOT NULL CHECK (duration IN (30, 60)),
  price         INT NOT NULL CHECK (price > 0),
  description   TEXT,
  UNIQUE (consultant_id, duration)
);

-- 5. コンサルタント空き時間
CREATE TABLE IF NOT EXISTS public.consultant_availability (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultant_id UUID NOT NULL REFERENCES public.consultants(id) ON DELETE CASCADE,
  date          DATE NOT NULL,
  time_slot     TEXT NOT NULL,
  UNIQUE (consultant_id, date, time_slot)
);

ALTER TABLE public.consultant_availability ENABLE ROW LEVEL SECURITY;

CREATE POLICY "availability_select_all"  ON public.consultant_availability FOR SELECT USING (true);
CREATE POLICY "availability_insert_own"  ON public.consultant_availability FOR INSERT WITH CHECK (
  auth.uid() = (SELECT user_id FROM public.consultants WHERE id = consultant_id)
);
CREATE POLICY "availability_delete_own"  ON public.consultant_availability FOR DELETE USING (
  auth.uid() = (SELECT user_id FROM public.consultants WHERE id = consultant_id)
);
CREATE POLICY "availability_update_own"  ON public.consultant_availability FOR UPDATE USING (
  auth.uid() = (SELECT user_id FROM public.consultants WHERE id = consultant_id)
);

-- 6. 予約
CREATE TABLE IF NOT EXISTS public.bookings (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultant_id  UUID NOT NULL REFERENCES public.consultants(id),
  user_id        UUID NOT NULL REFERENCES auth.users(id),
  menu_duration  INT NOT NULL,
  menu_price     INT NOT NULL,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  concern        TEXT,
  goal           TEXT,
  status         TEXT NOT NULL DEFAULT 'requested'
                   CHECK (status IN ('requested','awaiting_payment','confirmed','completed','cancelled')),
  payment_type   TEXT NOT NULL DEFAULT 'prepay' CHECK (payment_type IN ('prepay','postpay')),
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- 7. 支払い
CREATE TABLE IF NOT EXISTS public.payments (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id             UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  user_id                UUID NOT NULL REFERENCES auth.users(id),
  consultant_id          UUID NOT NULL REFERENCES public.consultants(id),
  amount                 INT NOT NULL CHECK (amount > 0),
  payment_method         TEXT NOT NULL DEFAULT 'bank_transfer',
  payment_status         TEXT NOT NULL DEFAULT 'unpaid'
                           CHECK (payment_status IN ('unpaid','bank_transfer_pending','paid','overdue','cancelled','refunded')),
  bank_transfer_deadline TIMESTAMPTZ,
  paid_at                TIMESTAMPTZ,
  admin_memo             TEXT,
  created_at             TIMESTAMPTZ DEFAULT NOW(),
  updated_at             TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (booking_id)
);

-- 6. レビュー
CREATE TABLE IF NOT EXISTS public.reviews (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultant_id    UUID NOT NULL REFERENCES public.consultants(id),
  user_id          UUID NOT NULL REFERENCES auth.users(id),
  author_name      TEXT NOT NULL,
  rating           INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment          TEXT NOT NULL,
  consultant_reply TEXT,
  replied_at       TIMESTAMPTZ,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (consultant_id, user_id)  -- 1人1レビュー
);

-- =============================================
-- Row Level Security（RLS）ポリシー設定
-- =============================================

ALTER TABLE public.profiles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultants           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultant_specialties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_menus    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews               ENABLE ROW LEVEL SECURITY;

-- profiles: 自分のプロフィールは読み書き可、他人のは読み取り可
CREATE POLICY "profiles_select_all"  ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert_own"  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own"  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- consultants: 承認済みは全員閲覧可、編集は本人のみ
CREATE POLICY "consultants_select_approved" ON public.consultants FOR SELECT USING (is_approved = true OR auth.uid() = user_id);
CREATE POLICY "consultants_insert_own"      ON public.consultants FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "consultants_update_own"      ON public.consultants FOR UPDATE USING (auth.uid() = user_id);

-- specialties/menus: consultantと同じポリシー
CREATE POLICY "specialties_select_all" ON public.consultant_specialties FOR SELECT USING (true);
CREATE POLICY "specialties_insert_own" ON public.consultant_specialties FOR INSERT WITH CHECK (
  auth.uid() = (SELECT user_id FROM public.consultants WHERE id = consultant_id)
);
CREATE POLICY "specialties_delete_own" ON public.consultant_specialties FOR DELETE USING (
  auth.uid() = (SELECT user_id FROM public.consultants WHERE id = consultant_id)
);

CREATE POLICY "menus_select_all"  ON public.consultation_menus FOR SELECT USING (true);
CREATE POLICY "menus_insert_own"  ON public.consultation_menus FOR INSERT WITH CHECK (
  auth.uid() = (SELECT user_id FROM public.consultants WHERE id = consultant_id)
);
CREATE POLICY "menus_update_own"  ON public.consultation_menus FOR UPDATE USING (
  auth.uid() = (SELECT user_id FROM public.consultants WHERE id = consultant_id)
);
CREATE POLICY "menus_delete_own"  ON public.consultation_menus FOR DELETE USING (
  auth.uid() = (SELECT user_id FROM public.consultants WHERE id = consultant_id)
);

-- bookings: 本人(ユーザー)とコンサルタントだけ閲覧可
CREATE POLICY "bookings_select_own" ON public.bookings FOR SELECT USING (
  auth.uid() = user_id OR
  auth.uid() = (SELECT user_id FROM public.consultants WHERE id = consultant_id)
);
CREATE POLICY "bookings_insert_auth" ON public.bookings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "bookings_update_own"  ON public.bookings FOR UPDATE USING (
  auth.uid() = user_id OR
  auth.uid() = (SELECT user_id FROM public.consultants WHERE id = consultant_id)
);

-- payments: 本人とコンサルタントのみ閲覧可
CREATE POLICY "payments_select_own" ON public.payments FOR SELECT USING (
  auth.uid() = user_id OR
  auth.uid() = (SELECT user_id FROM public.consultants WHERE id = consultant_id)
);
CREATE POLICY "payments_insert_auth" ON public.payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "payments_update_own"  ON public.payments FOR UPDATE USING (auth.uid() = user_id);

-- reviews: 全員閲覧可、書き込みは本人のみ
CREATE POLICY "reviews_select_all"   ON public.reviews FOR SELECT USING (true);
CREATE POLICY "reviews_insert_auth"  ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

-- =============================================
-- トリガー：ユーザー登録時にprofileを自動作成
-- =============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'user')
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- トリガー：レビュー投稿時にrating/countを自動更新
-- =============================================

CREATE OR REPLACE FUNCTION public.update_consultant_rating()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  UPDATE public.consultants
  SET
    rating = (SELECT AVG(rating) FROM public.reviews WHERE consultant_id = NEW.consultant_id),
    review_count = (SELECT COUNT(*) FROM public.reviews WHERE consultant_id = NEW.consultant_id),
    updated_at = NOW()
  WHERE id = NEW.consultant_id;
  RETURN NEW;
END;
$$;

-- =============================================
-- トリガー：payments.updated_at を自動更新
-- =============================================

CREATE OR REPLACE FUNCTION public.update_payments_timestamp()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_payment_updated ON public.payments;
CREATE TRIGGER on_payment_updated
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.update_payments_timestamp();

DROP TRIGGER IF EXISTS on_review_created ON public.reviews;
CREATE TRIGGER on_review_created
  AFTER INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_consultant_rating();

-- =============================================
-- マイグレーション：reviews テーブルに返信カラムを追加
-- （既存DBに適用する場合のみ実行）
-- =============================================

ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS consultant_reply TEXT;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS replied_at TIMESTAMPTZ;

-- reviews: コンサルタント本人が自分のレビューに返信できる
CREATE POLICY IF NOT EXISTS "reviews_update_consultant"
  ON public.reviews FOR UPDATE
  USING (
    consultant_id IN (
      SELECT id FROM public.consultants WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    consultant_id IN (
      SELECT id FROM public.consultants WHERE user_id = auth.uid()
    )
  );
