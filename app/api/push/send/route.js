import { NextResponse } from 'next/server';
import webpush from 'web-push';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MESSAGES = {
  morning: [
    {
      title: 'أذكار الصباح ☀️ — سيد الاستغفار',
      body: 'اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أبوء لك بنعمتك عليّ وأبوء بذنبي فاغفر لي.',
      url: '/',
    },
    {
      title: 'أذكار الصباح ☀️ — توكل وبداية قوية',
      body: 'أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.',
      url: '/',
    },
    {
      title: 'أذكار الصباح ☀️ — حصن يومك',
      body: 'بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم (3 مرات) — ولا تنسَ آية الكرسي.',
      url: '/',
    },
    {
      title: 'أذكار الصباح ☀️ — طلب البركة',
      body: 'اللهم إني أسألك علماً نافعاً، ورزقاً طيباً، وعملاً متقبلاً.. حدّد أهم مهمة هتنجزها النهارده قبل ما تفتح السوشيال.',
      url: '/',
    },
    {
      title: 'أذكار الصباح ☀️ — تفويض الأمر',
      body: 'يا حي يا قيوم برحمتك أستغيث، أصلح لي شأني كله، ولا تكلني إلى نفسي طرفة عين.',
      url: '/',
    },
  ],
  duha: [
    {
      title: 'وقت الضحى 🌤️ — صدقة عن كل مفصل',
      body: 'ركعتا الضحى لا تأخذان 3 دقائق وتبارك لك في وقتك ورزقك وعقلك طوال اليوم.',
      url: '/',
    },
    {
      title: 'جدّد نيتك وشغلك 🎯',
      body: 'سبحان الله وبحمده، سبحان الله العظيم.. ادخل الآن في أول ساعة عمل عميق بدون تليفون.',
      url: '/',
    },
  ],
  noon: [
    {
      title: 'فحص منتصف اليوم ⚡',
      body: 'حط التليفون في أوضة تانية لمدة 50 دقيقة — ساعة تركيز صافية ترفع مؤشرك أكتر من 5 ساعات متقطعة.',
      url: '/',
    },
    {
      title: 'استغفار وتجديد طاقة 💧',
      body: 'أستغفر الله العظيم وأتوب إليه.. اشرب كوباية ميه دلوقتي، وراجع باقيلك إيه من مهام اليوم.',
      url: '/',
    },
    {
      title: 'تنبيه البوصلة 🧭',
      body: 'إنت بتنجز شغل حقيقي دلوقتي ولا بتلف في دايرة التخطيط والسوشيال؟ ارجع للمهمة الأساسية فوراً.',
      url: '/',
    },
  ],
  evening: [
    {
      title: 'أذكار المساء 🌙 — تحصين المساء',
      body: 'أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.',
      url: '/',
    },
    {
      title: 'أذكار المساء 🌙 — العافية والسكينة',
      body: 'اللهم عافني في بدني، اللهم عافني في سمعي، اللهم عافني في بصري، لا إله إلا أنت (3 مرات).',
      url: '/',
    },
    {
      title: 'أذكار المساء 🌙 — تفريغ القلق',
      body: 'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم (7 مرات) — وخذ 5 دقائق هادئة لأذكارك.',
      url: '/',
    },
    {
      title: 'أذكار المساء 🌙 — الحفظ من الشر',
      body: 'أعوذ بكلمات الله التامات من شر ما خلق (3 مرات) — لا تنسَ المعوذات والإخلاص.',
      url: '/',
    },
  ],
  checkin: [
    {
      title: 'الساعة 11:30 — إغلاق جلسة البورصة 📊',
      body: 'دقيقة واحدة قبل النوم: سجّل صلواتك، ساعات شغلك، واستخدامك للتليفون عشان مؤشر LIFE-IDX يتحرك بالأرقام الحقيقية.',
      url: '/',
    },
    {
      title: 'خش قيّم يومك دلوقتي 📈',
      body: 'الجلسة هتقفل! هل مؤشرك النهارده أخضر ولا أحمر؟ سجّل تقييمك اليومي قبل ما تنام.',
      url: '/',
    },
  ],
  sleep: [
    {
      title: 'أذكار النوم والوتر 🌌',
      body: 'باسمك ربي وضعت جنبي وبك أرفعه.. اختم يومك بركعة وتر وآية الكرسي وسيب الموبايل عشان قطاع النوم ما يقعش.',
      url: '/',
    },
  ],
};

function getCairoHour() {
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Cairo',
    hour: '2-digit',
    hour12: false,
  }).format(new Date());
  const h = Number(formatted);
  return Number.isNaN(h) ? 12 : h % 24;
}

function resolveAutoType() {
  const hour = getCairoHour();
  if (hour >= 5 && hour < 10) return 'morning';
  if (hour >= 10 && hour < 12) return 'duha';
  if (hour >= 12 && hour < 16) return 'noon';
  if (hour >= 16 && hour < 21) return 'evening';
  if (hour >= 21 && hour <= 23) return 'checkin';
  return 'sleep';
}

function pickMessage(type) {
  const resolved = type === 'auto' || !MESSAGES[type] ? resolveAutoType() : type;
  const list = MESSAGES[resolved];
  return { resolved, msg: list[Math.floor(Math.random() * list.length)] };
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const authHeader = request.headers.get('authorization');
  const providedSecret =
    searchParams.get('secret') || (authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : '');

  if (!process.env.CRON_SECRET || providedSecret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY;

  if (!supabaseUrl || !serviceKey || !vapidPublic || !vapidPrivate) {
    return NextResponse.json({ error: 'Missing server environment variables' }, { status: 500 });
  }

  webpush.setVapidDetails('mailto:admin@life-idx.app', vapidPublic, vapidPrivate);
  const supabaseAdmin = createClient(supabaseUrl, serviceKey);

  const { data: subs, error } = await supabaseAdmin.from('push_subscriptions').select('*');
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const requestedType = searchParams.get('type') || 'auto';
  const { resolved, msg } = pickMessage(requestedType);
  const payload = JSON.stringify(msg);

  let sent = 0;
  let removed = 0;

  for (const sub of subs || []) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        payload
      );
      sent++;
    } catch (err) {
      if (err.statusCode === 404 || err.statusCode === 410) {
        await supabaseAdmin.from('push_subscriptions').delete().eq('id', sub.id);
        removed++;
      }
    }
  }

  return NextResponse.json({ ok: true, type: resolved, cairoHour: getCairoHour(), sent, removed });
}
