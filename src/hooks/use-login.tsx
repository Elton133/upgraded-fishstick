import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { signIn } from 'next-auth/react';
import { z } from 'zod';

export default function useLogin() {
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  const schema = z.object({
    email: z.string().email({
      message: 'Please enter a valid email address',
    }),
    password: z.string().min(8, {
      message: 'Password must be at least 8 characters long',
    }),
  });

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
    },
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  const onSubmit = async (values: z.infer<typeof schema>) => {
    setLoading(true);
    toast.promise(
      async () =>
        await signIn('credentials', {
          email: values.email,
          password: values.password,
          redirect: false,
          callbackUrl: '/dashboard',
        }).then(async (res) => {
          if (res?.ok) {
            // Wait for cookies to be set and session to be established
            // In production, network latency may require more time
            await new Promise(resolve => setTimeout(resolve, 300));
            return true;
          } else if (res?.error) {
            throw new Error(res.error);
          }
          throw new Error('Login failed');
        }),
      {
        loading: 'Signing in...',
        success: async (data) => {
          if (data) {
            // Use window.location for a full page reload to ensure cookies are sent
            // This is more reliable in production environments
            if (typeof window !== 'undefined') {
              window.location.href = '/dashboard';
            }
            return 'Signed in successfully';
          }
        },
        error: (error) => {
          form.setError('email', {
            type: 'manual',
            message: error?.message,
          });
          return error?.message;
        },
        finally: () => {
          setLoading(false);
        },
      }
    );
  };

  return {
    register,
    handleSubmit,
    errors,
    onSubmit,
    loading,
    form,
    schema,
  };
}
