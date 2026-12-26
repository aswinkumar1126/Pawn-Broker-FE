import bangles from '../assets/gold-bangles.jpg'

export function JewelleryPanel() {
  return (
    <aside
      className="signin-photo"
      aria-label="Gold loan services"
    >
      <img
        src={bangles}
        alt=""
        fetchPriority="high"
      />
      <div className="signin-caption">
        <span>Pawn broking</span>
        <p>
          Gold loan <em>workspace</em>
        </p>
      </div>
    </aside>
  )
}
