'use client';
import {Suspense} from 'react';
import {ChatRoom} from '@/components/ChatRoom';
export default function ChatPage(){return <Suspense fallback={<main>Memuat chat...</main>}><ChatRoom channel="nutrition" defaultDoctor="Ahli Gizi" back="/layanan/gizi"/></Suspense>}
'@ | Set-Content -Path "app/layanan/gizi/chat/page.tsx" -Encoding UTF8