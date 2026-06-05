import MainPage from "./pages/mainpage/mainpage"
import Registration from "./pages/registration/registration";
import Login from "./pages/login/login";
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Profile from "./pages/profile/profile";
import Newslist from "./pages/newslist/newslist";
import Gamelist from "./pages/gamelist/gamelist";
import News from "./pages/news/news";
import Game from "./pages/game/game";

function App() {
  
  return (
    <>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<MainPage/>}/>
            <Route path="/registration" element={<Registration/>}/>
            <Route path="/login" element={<Login/>}/>
            <Route path="/profile" element={<Profile/>}/>
            <Route path="/newslist" element={<Newslist/>}/>
            <Route path="/gamelist" element={<Gamelist/>}/>
            <Route path="/news" element={<News/>}/>         
            <Route path="/game" element={<Game/>}/>         
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </>
  )
}

export default App
