export default function StatCard({ label, value, note, icon: Icon, tone = 'yellow' }) {
  return <article className="stat-card">
    <div className={`stat-card__icon tone-${tone}`}><Icon size={19}/></div>
    <p className="stat-card__label">{label}</p>
    <p className="stat-card__value">{value}</p>
    <p className="stat-card__note">{note}</p>
  </article>
}
