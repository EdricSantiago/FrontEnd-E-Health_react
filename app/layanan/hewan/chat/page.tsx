'use client';
import {Suspense} from 'react';
import {ChatRoom} from '@/components/ChatRoom';
export default function ChatPage(){return <Suspense fallback={<main>Memuat chat...</main>}><ChatRoom channel="animal" defaultDoctor="Dokter Hewan" back="/layanan/hewan"/></Suspense>}
'@ | Set-Content -Path "app/layanan/hewan/chat/page.tsx" -Encoding UTF8