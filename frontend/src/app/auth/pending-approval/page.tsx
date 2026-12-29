'use client';

import { ChildRequests } from '@/components/shared/child-requests';

import { ProfileForm } from '@/components/shared/profile-form';
import Link from 'next/link';
import { Clock, XCircle } from 'lucide-react';
import { AuthShowcasePanel } from '@/components/auth/auth-showcase-panel';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/auth-context';

export default function PendingApprovalPage() {
  const { user, logout } = useAuth();
  const isRejected = user?.accountStatus === 'REJECTED';

  return (
    <div className="auth-shell grid min-h-screen lg:grid-cols-2">
      <AuthShowcasePanel
        title={isRejected ? 'Registration declined' : 'Almost there'}
        description="Every parent account is verified by the school office before it can access the parent portal."
      />
      <div className="flex items-center justify-center bg-secondary/30 px-4 py-12">
        <div className="w-full max-w-xl space-y-5">
          <Card className="w-full text-center">
            <CardHeader>
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary">
                {isRejected ? (
                  <XCircle className="size-6 text-destructive" />
                ) : (
                  <Clock className="size-6 text-primary" />
                )}
              </div>
              <CardTitle className="text-xl">
                {isRejected ? 'We could not verify this account' : 'Your account is awaiting approval'}
              </CardTitle>
              <CardDescription>
                {isRejected
                  ? "The school office wasn't able to confirm you have a student enrolled here. Please visit or call the school office to sort this out."
                  : 'Your account was created. Submit a request below for each enrolled child. The school will verify your details.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                You can use the parent portal once the school approves your account.
              </p>
              <div className="flex flex-col gap-2">
                <Button asChild>
                  <Link href="/admissions">Apply for admission</Link>
                </Button>
                <Link className="py-2 underline" href="/track">
                  Track application
                </Link>
                <Button asChild variant="outline">
                  <Link href="/">Browse the public website</Link>
                </Button>
                <Button variant="ghost" onClick={() => logout()}>
                  Sign out
                </Button>
              </div>
            </CardContent>
          </Card>
          {user?.parent?.status === 'PENDING' && (
            <div className="space-y-4">
              <ChildRequests />
              <details className="rounded-xl border bg-background p-4">
                <summary className="cursor-pointer font-semibold text-primary">Complete your profile</summary>
                <div className="mt-4">
                  <ProfileForm key={user.id} />
                </div>
              </details>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
