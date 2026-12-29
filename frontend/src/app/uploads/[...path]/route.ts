import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/lib/session';
import { NextRequest, NextResponse } from 'next/server';
import { proxyMedia } from '@/lib/media-proxy';

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  if (!path.length || path.some(part => !/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(part))) {
    return NextResponse.json({ message: 'Media not found' }, { status: 404 });
  }
  if (path.length === 2 && ['announcements', 'messages', 'admissions'].includes(path[0])) {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    return proxyMedia(request, new URL(`${process.env.API_URL}/${path[0]}/media/${path[1]}`), token ? `Bearer ${token}` : undefined);
  }
  if (path.length === 2 && path[0] === 'avatars') {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!token) return NextResponse.json({ message: 'Sign in required' }, { status: 401 });
    return proxyMedia(request, new URL(`${process.env.API_URL}/avatars/${path[1]}`), 'Bearer ' + token);
  }
  return proxyMedia(request, new URL(`/uploads/${path.join('/')}`, process.env.API_URL));
}
