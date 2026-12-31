'use client';
import * as React from 'react';
import { SignInPage } from '@toolpad/core/SignInPage';
import type { Session } from '@toolpad/core/AppProvider';
import { useNavigate } from 'react-router';
import { useSession } from '../SessionContext';

const DEFAULT_EMAIL = 'demo@example.com';
const DEFAULT_PASSWORD = 'demo';

const fakeAsyncGetSession = async (formData: any): Promise<Session> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (formData.get('password')) {
        resolve({
          user: {
            name: 'Harry Ho',
            email: formData.get('email') || DEFAULT_EMAIL,
            image: '/assets/images/avatar/avatar-25.webp',
          },
        });
      } else {
        reject(new Error('Incorrect credentials.'));
      }
    }, 1000);
  });
};

export default function SignInView() {
  const { setSession } = useSession();
  const navigate = useNavigate();
  return (
    <SignInPage
      providers={[{ id: 'credentials', name: 'Credentials' }]}
      slotProps={{
        emailField: { defaultValue: DEFAULT_EMAIL },
        passwordField: { defaultValue: DEFAULT_PASSWORD },
      }}
      signIn={async (provider, formData, callbackUrl) => {
        // Demo session
        try {
          const session = await fakeAsyncGetSession(formData);
          if (session) {
            setSession(session);
            navigate(callbackUrl || '/', { replace: true });
            return {};
          }
        } catch (error) {
          return { error: error instanceof Error ? error.message : 'An error occurred' };
        }
        return {};
      }}
    />
  );
}
