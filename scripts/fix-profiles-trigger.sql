-- Eliminar trigger y función existentes si existen
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Crear función para manejar nuevos usuarios con SECURITY DEFINER
-- Esto permite que la función se ejecute con permisos de superusuario
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER -- Ejecutar con permisos elevados para ignorar RLS
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    'admin', -- Rol por defecto para nuevos usuarios
    NOW(),
    NOW()
  );
  RETURN NEW;
EXCEPTION
  WHEN others THEN
    -- Log el error pero no fallar la creación del usuario
    RAISE WARNING 'Error creating profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;

-- Crear trigger que se ejecuta después de insertar en auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Actualizar políticas RLS para profiles
-- Eliminar política restrictiva existente si existe
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Crear nueva política que permita a los usuarios crear su propio perfil
CREATE POLICY "Users can insert own profile" 
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Asegurar que la política de SELECT permita ver todos los perfiles
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;
CREATE POLICY "Users can view all profiles"
  ON public.profiles
  FOR SELECT
  USING (true);

-- Asegurar que la política de UPDATE solo permita actualizar el propio perfil
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Comentarios informativos
COMMENT ON FUNCTION public.handle_new_user() IS 
  'Automatically creates a profile when a new user signs up. Uses SECURITY DEFINER to bypass RLS.';
