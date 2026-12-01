import { Link, useLocation } from 'react-router-dom'
import { Check } from 'lucide-react'
import Brand from '../components/Brand'
export default function Success() {
  const location = useLocation()
  const categoryName = (location.state as { categoryName?: string } | null)?.categoryName
  return <main className="success-page"><Brand /><section className="vote-receipt"><span className="receipt-check"><Check size={30} /></span><p className="eyebrow">Participação confirmada</p><h1>Seu voto<br />foi registrado.</h1><p className="muted">Obrigado por participar da escolha.</p>{categoryName && <div className="receipt-category"><span>Categoria</span><strong>{categoryName}</strong></div>}<p className="muted">O voto foi salvo no servidor do evento e não pode ser alterado.</p><Link className="btn btn-fire" to="/categorias">Voltar às categorias</Link></section></main>
}
