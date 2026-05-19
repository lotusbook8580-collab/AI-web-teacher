import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, topic, message } = body;

    if (!name || !email || !topic || !message) {
      return NextResponse.json({ error: '必須項目が不足しています' }, { status: 400 });
    }

    if (message.length > 1000) {
      return NextResponse.json({ error: 'メッセージが長すぎます' }, { status: 400 });
    }

    // TODO: Resend等でメール送信
    // await resend.emails.send({ from: process.env.EMAIL_FROM, to: 'support@...', subject: `お問い合わせ: ${topic}`, ... })

    console.log('[Contact Form]', { name, email, topic, messageLength: message.length });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
