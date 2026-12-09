import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminDb = createAdminClient();
  if (!adminDb) {
    return NextResponse.json(
      { error: 'Service role client not configured.' },
      { status: 503 }
    );
  }

  try {
    const [donationsRes, campaignsRes, volunteersRes, messagesRes] =
      await Promise.all([
        adminDb
          .from('donations')
          .select(
            'id, donor_name, donor_email, amount, donation_category, payment_status, receipt_number, razorpay_payment_id, is_anonymous, created_at, verified_at'
          )
          .order('created_at', { ascending: false }),
        adminDb.from('campaigns').select('id, title, status, target_amount, amount_raised'),
        adminDb.from('volunteers').select('id, status'),
        adminDb.from('contact_messages').select('id, status'),
      ]);

    const donations = donationsRes.data || [];
    const campaigns = campaignsRes.data || [];
    const volunteers = volunteersRes.data || [];
    const messages = messagesRes.data || [];

    const paidDonations = donations.filter((d) => d.payment_status === 'paid');
    const pendingDonations = donations.filter(
      (d) => d.payment_status === 'pending'
    );

    const totalAmountCollected = paidDonations.reduce(
      (sum, d) => sum + Number(d.amount || 0),
      0
    );

    const uniqueDonors = new Set(
      paidDonations.map((d) => (d.donor_email || '').toLowerCase()).filter(Boolean)
    );

    const activeCampaigns = campaigns.filter((c) => c.status === 'active');

    // Category breakdown (paid donations)
    const categoryMap = new Map();
    for (const d of paidDonations) {
      const cat = d.donation_category || 'General Donation';
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + Number(d.amount || 0));
    }
    const donationsByCategory = Array.from(categoryMap.entries())
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total);

    // Daily donations over the last 14 days
    const dailyMap = new Map();
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, 0);
    }
    for (const d of paidDonations) {
      const dayKey = (d.verified_at || d.created_at || '').slice(0, 10);
      if (dailyMap.has(dayKey)) {
        dailyMap.set(dayKey, dailyMap.get(dayKey) + Number(d.amount || 0));
      }
    }
    const donationsOverTime = Array.from(dailyMap.entries()).map(
      ([date, total]) => ({
        date,
        label: new Date(date).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
        }),
        total,
      })
    );

    // Monthly fundraising performance (last 6 months)
    const monthlyMap = new Map();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap.set(key, {
        month: key,
        label: d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
        total: 0,
        count: 0,
      });
    }
    for (const d of paidDonations) {
      const ym = (d.verified_at || d.created_at || '').slice(0, 7);
      if (monthlyMap.has(ym)) {
        const entry = monthlyMap.get(ym);
        entry.total += Number(d.amount || 0);
        entry.count += 1;
      }
    }

    return NextResponse.json({
      admin: auth.admin,
      overview: {
        totalDonations: donations.length,
        totalAmountCollected,
        successfulTransactions: paidDonations.length,
        pendingTransactions: pendingDonations.length,
        numberOfDonors: uniqueDonors.size,
        activeCampaigns: activeCampaigns.length,
        pendingVolunteers: volunteers.filter((v) => v.status === 'pending').length,
        unreadMessages: messages.filter((m) => m.status === 'unread').length,
      },
      charts: {
        donationsOverTime,
        donationsByCategory,
        monthlyPerformance: Array.from(monthlyMap.values()),
      },
      recentDonations: donations.slice(0, 8),
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    return NextResponse.json(
      { error: 'Unable to load dashboard analytics.' },
      { status: 500 }
    );
  }
}
