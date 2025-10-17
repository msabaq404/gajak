import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET() {
  const supabase = createRouteHandlerClient({ cookies });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { data: profile, error } = await supabase
    .from('customers')
    .select('full_name, phone, email, address, city, postal_code')
    .eq('auth_user_id', session.user.id)
    .single();

  if (error) {
    // If no profile, we can return defaults or an empty object
    if (error.code === 'PGRST116') {
        return NextResponse.json({ email: session.user.email });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ...profile, email: session.user.email });
}

export async function PUT(request: Request) {
    const supabase = createRouteHandlerClient({ cookies });

    const {
        data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
        return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { fullName, phone, email, password, address, city, postal_code } = await request.json();

    // Update user's auth email and password if provided
    if (email || password) {
        const authData: { email?: string; password?: string } = {};
        if (email) authData.email = email;
        if (password) authData.password = password;

        const { error: authError } = await supabase.auth.updateUser(authData);
        if (authError) {
            return NextResponse.json({ error: authError.message }, { status: 500 });
        }
    }

    // Update profile data in 'customers' table
    const { error: profileError } = await supabase
      .from('customers')
      .upsert({
        auth_user_id: session.user.id,
        full_name: fullName,
        phone: phone || session.user.phone,
        email: email || session.user.email,
        address: address,
        city: city,
        postal_code: postal_code,
      }, {
        onConflict: 'auth_user_id',
      });

    if (profileError) {
        return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Profile updated successfully' });
}
