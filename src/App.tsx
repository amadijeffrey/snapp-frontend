import { Route, Routes } from 'react-router-dom'
import { RedirectIfAuthed, RequireAuth } from './auth/RequireAuth'
import { Home } from './screens/Home'
import { Search } from './screens/Search'
import { CreatePost } from './screens/CreatePost'
import { Profile } from './screens/Profile'
import { EditProfile } from './screens/EditProfile'
import { PostView } from './screens/PostView'
import { Login } from './screens/Login'
import { Register } from './screens/Register'
import { SessionEnded } from './screens/SessionEnded'
import { NotFound } from './screens/NotFound'

export function App() {
  return (
    <Routes>
      <Route element={<RedirectIfAuthed />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route path="/session-ended" element={<SessionEnded />} />

      <Route element={<RequireAuth />}>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/new" element={<CreatePost />} />
        <Route path="/settings/profile" element={<EditProfile />} />
        <Route path="/p/:postId" element={<PostView />} />
        {/* The API looks users up by id only, so profiles live at /:userId. */}
        <Route path="/:userId" element={<Profile />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
