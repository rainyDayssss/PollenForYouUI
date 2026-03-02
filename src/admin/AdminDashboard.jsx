// admin/AdminDashboard.jsx
// -------------------------
// Shows basic analytics for the shop owner.
// Currently mocked with placeholder data.
//
// TODO: Wire to real Supabase queries when an `orders` table is added.

// ── Mock data — replace with real Supabase queries later ──────────────────────
const MOCK_STATS = {
  totalOrders: 142,
  todayOrders: 7,
  topProducts: [
    { name: 'Sunflower Bouquet', count: 38 },
    { name: 'Rose + Latte Combo', count: 29 },
    { name: 'Birthday Cake Box', count: 21 },
    { name: 'Mixed Blooms',      count: 17 },
  ],
  recentDays: [
    { date: '2024-03-10', count: 5 },
    { date: '2024-03-11', count: 8 },
    { date: '2024-03-12', count: 4 },
    { date: '2024-03-13', count: 10 },
    { date: '2024-03-14', count: 7 },
  ],
}

export default function AdminDashboard() {
  const { totalOrders, todayOrders, topProducts, recentDays } = MOCK_STATS

  return (
    <div className="admin-section">
      <h2>Dashboard</h2>
      <p className="admin-note">
        📊 Analytics are currently mocked. Connect an <code>orders</code> table
        to Supabase to see real data.
      </p>

      {/* ── Stat cards ──────────────────────────────────────────────────── */}
      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-card__icon">📦</span>
          <span className="stat-card__value">{totalOrders}</span>
          <span className="stat-card__label">Total Orders</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__icon">📅</span>
          <span className="stat-card__value">{todayOrders}</span>
          <span className="stat-card__label">Today's Orders</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__icon">⭐</span>
          <span className="stat-card__value">{topProducts[0]?.name}</span>
          <span className="stat-card__label">Top Product</span>
        </div>
      </div>

      {/* ── Top products ─────────────────────────────────────────────────── */}
      <div className="admin-subsection">
        <h3>Most Ordered Products</h3>
        <ol className="top-products-list">
          {topProducts.map((p, idx) => (
            <li key={idx} className="top-products-list__item">
              <span className="top-products-list__rank">#{idx + 1}</span>
              <span className="top-products-list__name">{p.name}</span>
              <span className="top-products-list__count">{p.count} orders</span>
            </li>
          ))}
        </ol>
      </div>

      {/* ── Recent daily counts ───────────────────────────────────────────── */}
      <div className="admin-subsection">
        <h3>Orders (Last 5 Days)</h3>
        <div className="bar-chart">
          {recentDays.map((d) => {
            const maxCount = Math.max(...recentDays.map((r) => r.count))
            const heightPct = (d.count / maxCount) * 100

            return (
              <div key={d.date} className="bar-chart__col">
                <span className="bar-chart__count">{d.count}</span>
                <div
                  className="bar-chart__bar"
                  style={{ height: `${heightPct}%` }}
                />
                <span className="bar-chart__label">
                  {d.date.slice(5)} {/* MM-DD */}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}