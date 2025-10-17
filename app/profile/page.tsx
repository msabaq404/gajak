import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import AuthForm from '@/components/AuthForm';
import ProfileForm from '@/components/ProfileForm';
import { Toaster } from '@/components/ui/sonner';
import Link from 'next/link';

export default async function ProfilePage() {
  const supabase = createServerComponentClient({ cookies });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  let userProfile = null;
  if (session) {
    const { data: profile } = await supabase
      .from('customers')
      .select('full_name, phone, email, address, city, postal_code')
      .eq('auth_user_id', session.user.id)
      .single();

    userProfile = {
      email: session.user.email || '',
      fullName: profile?.full_name || '',
      phone: profile?.phone || '',
      address: profile?.address || '',
      city: profile?.city || '',
      postal_code: profile?.postal_code || '',
    };
  }

  return (
    <div className="container mx-auto">
      <Toaster richColors />
      {!session ? (
        <AuthForm />
      ) : (
       
          <div>
            <h1 className="text-3xl text-center font-bold mb-8">Your Profile</h1>
            <ProfileForm profile={userProfile!} />
          </div>

      )}
    </div>
  );
}
