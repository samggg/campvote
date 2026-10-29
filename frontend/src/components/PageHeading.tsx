export default function PageHeading({ title, description }: { title: string; description: string }) {
  return <header className="page-heading"><p className="eyebrow">CampVote / Organização</p><h1>{title}</h1><p>{description}</p></header>
}
