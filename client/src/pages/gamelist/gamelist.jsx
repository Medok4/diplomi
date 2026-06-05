import axios from 'axios';
import './gamelist.scss'
import Nav_menu from '../../components/navmenu/navmenu';
import Footer from '../../components/footer/footer';
import { Link } from 'react-router-dom';



export default function Gamelist(){


    return(
        <>
            <Nav_menu/>
            <div className='game_space'>
              <p>Наши игры</p>
                <div className='news_workspace'>
                    <div className='news_t'>
                      <div></div>

                      <Link to={'/game'} className='bigNTTT'>Code 6</Link>
                      <p className='whitenews'>Hide and Seek Horror game in a cyberpunk world</p>
                    </div>
                </div>
                
                
            </div>
            <Footer/>
        </>
    )
}