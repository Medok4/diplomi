import './navmenu.scss'
import logo2 from '../../assets/logo2.png'
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Nav_menu (){

    const {user, logout} = useAuth()

    return(
        <>
            <div className='nav_space'>
                <div className='nav_workspace'>
                    <Link to="/"><img src={logo2} alt="" /></Link>
                    
                    <div className='nav_links'>
                        <Link to="/gamelist">Наши игры</Link>
                        <Link to="/newslist">Новости</Link>
                        <a href="">О нас</a>

                        {user ? (
                            <>
                                <Link className='login_text' to="/profile">{user.username}</Link>
                                <button className='login_button' onClick={logout}>Выйти</button>
                            </>
                        ) : (
                            <>
                                <Link to="/login">Войти</Link>
                                <Link to="/registration">Зарегистрироваться</Link>
                            </>
                        )}

                        
                    </div>
                </div>
            </div>
        </>
    )
}