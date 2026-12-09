import { RedirectIfAuthed } from '@/components/layout/guards'
import { Login } from '@/views/Login'

export default function RootPage() {
  return (
    <RedirectIfAuthed>
      <Login />
    </RedirectIfAuthed>
  )
}
