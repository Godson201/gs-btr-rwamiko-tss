'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AuthShowcasePanel } from '@/components/auth/auth-showcase-panel';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { useAuth } from '@/contexts/auth-context';
import { LanguageSwitcher } from '@/components/shared/language-switcher';

const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .regex(/^\S+\s+.+$/, 'Enter your first and last names'),
    contact: z
      .string()
      .trim()
      .refine(
        (value) => /^07[2389]\d{7}$/.test(value) || z.string().email().safeParse(value).success,
        'Enter a valid email or a 10-digit number starting with 072, 073, 078 or 079',
      ),
    password: z.string().min(8, 'Use at least 8 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type SignupValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const { registerParent } = useAuth();
  const [serverError, setServerError] = useState('');
  const form = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { fullName: '', contact: '', password: '', confirmPassword: '' },
  });

  async function onSubmit({ fullName, contact, password }: SignupValues) {
    setServerError('');
    const [firstName, ...rest] = fullName.split(/\s+/);
    try {
      await registerParent({
        firstName,
        lastName: rest.join(' '),
        password,
        ...(contact.includes('@') ? { email: contact.toLowerCase() } : { phone: contact }),
      });
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Registration failed');
    }
  }

  return (
    <div className="auth-shell grid min-h-screen lg:grid-cols-2">
      <AuthShowcasePanel
        title="Parent portal"
        description="Stay connected with your child's learning at G.S BTR RWAMIKO TSS."
      />
      <main className="relative flex items-center justify-center bg-secondary/30 px-4 py-14">
        <div className="absolute right-4 top-4 lg:hidden">
          <LanguageSwitcher compact />
        </div>
        <Card className="w-full max-w-md shadow-sm">
          <CardHeader>
            <h1 className="text-2xl font-semibold tracking-tight">Create a parent account</h1>
            <CardDescription>You can add your profile and child&apos;s details after signing up.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {(
                  [
                    ['fullName', 'Full name', 'name', 'First and last names'],
                    ['contact', 'Email or phone number', 'username', 'Email or 10-digit MTN / Airtel number'],
                    ['password', 'Password', 'new-password', 'At least 8 characters'],
                    ['confirmPassword', 'Confirm password', 'new-password', 'Repeat your password'],
                  ] as const
                ).map(([name, label, autoComplete, placeholder]) => {
                  const Field = autoComplete === 'new-password' ? PasswordInput : Input;
                  return (
                    <FormField
                      key={name}
                      control={form.control}
                      name={name}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{label}</FormLabel>
                          <FormControl>
                            <Field
                              {...field}
                              className="h-11"
                              autoComplete={autoComplete}
                              autoCapitalize={name === 'fullName' ? 'words' : 'none'}
                              placeholder={placeholder}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  );
                })}
                {serverError && (
                  <p role="alert" className="text-sm text-destructive">
                    {serverError}
                  </p>
                )}
                <Button className="h-11 w-full" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? 'Creating account...' : 'Create account'}
                </Button>
              </form>
            </Form>
            <p className="mt-5 text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link className="font-medium text-primary hover:underline" href="/auth/login">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
