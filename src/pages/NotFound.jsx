import { Link } from 'react-router-dom'
import { PageHead } from '../components/ui/Section.jsx'

export default function NotFound() {
  return (
    <>
      <PageHead title="Not found">That path does not exist in this tool.</PageHead>
      <Link to="/overview">Go to Overview</Link>
    </>
  )
}
