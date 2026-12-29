'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Request = {
  id: string;
  studentName: string;
  admissionNo: string;
  status: string;
  parent?: { status: string; user: { firstName: string; lastName: string; phone: string; email: string } };
};

export function ChildRequests({ admin = false }: { admin?: boolean }) {
  const { user } = useAuth();
  const cache = useQueryClient();
  const path = admin ? '/parents/requests' : '/parents/me/requests';
  const { data, error } = useQuery({
    queryKey: [path, user?.id],
    enabled: !!user,
    queryFn: async () => (await api.get<Request[]>(path)).data,
  });
  async function post(url: string, body?: object) {
    try {
      await api.post(url, body);
      await cache.invalidateQueries({ queryKey: [path] });
      toast.success('Request recorded');
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  return (
    <section className="space-y-4 rounded-xl border bg-background p-5 text-left">
      <h2 className="text-lg font-bold">{admin ? 'Child association requests' : 'Link a child'}</h2>
      {admin ? (
        <p>
          Check identity and guardianship against school records before approving. Approve the parent account
          separately.
        </p>
      ) : (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void post(path, Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          <p>Send a separate request for each child. The school verifies each request.</p>
          <label>
            Student’s full name
            <Input name="studentName" maxLength={160} required />
          </label>
          <label>
            Admission number
            <Input name="admissionNo" maxLength={80} required />
          </label>
          <Button>Request school review</Button>
        </form>
      )}
      {error && <p role="alert">{error.message}</p>}
      {data?.map((r) => (
        <div key={r.id} className="space-y-2 border-t pt-3">
          <p>
            {r.studentName} · {r.admissionNo} · {r.status}
          </p>
          {admin && r.parent && (
            <>
              <p>
                {r.parent.user.firstName} {r.parent.user.lastName} · {r.parent.user.phone || r.parent.user.email} ·{' '}
                {r.parent.status}
              </p>
              {['approve', 'reject'].map((d) => (
                <Button
                  key={d}
                  className="mr-2"
                  variant="outline"
                  onClick={() => {
                    if (confirm('Confirm decision after checking the school records?'))
                      void post(path + '/' + r.id + '/' + d);
                  }}
                >
                  {d}
                </Button>
              ))}
            </>
          )}
        </div>
      ))}
    </section>
  );
}
