import './mainpage.scss'
import logo from '../assets/logo.png'
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import placeholder from '../assets/placeholder.png'
import arrow from '../assets/arrow.png'
import stars from '../assets/stars.png'
import logo2 from '../assets/logo2.png'


const api = axios.create({
  baseURL: 'http://localhost:3001/api'
});

export default function MainPage(){

    const [description, setDescription] = useState('')
    const [news, setNews] = useState([])

    useEffect(() => {
    fetchNews();
  }, []);

    const fetchNews = async () => {
    try {
      const response = await api.get('/getnews');
      setNews(response.data);
    } catch (err) {
      console.error('Error fetching news:', err.response?.data || err.message);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    
    try {
      const response = await api.post('/addnews', {
        description
      });
      
      setDescription('');
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'add news failed';
      setMessage(errorMessage);
    }
  };


    return(
        <>
            <header>
                <div className='header_workspace'>
                    <div className='hw_logo'>
                        <img src={logo} alt="" />
                        <p>Angelus Novus</p>
                    </div>

                    <div className='hw_hard'>
                        <p className='hwh_bigp'>Angelus <br /> Novus</p>
                        <div className='hwh_graybox'><p>Lorem ipsum dolor sit amet, consec-tetur adipcing elit. Vestibulum sitam sagittis magna, id rho-nascus velit.</p></div>
                        <img className='hwh_placeholder' src={placeholder} alt="" />
                    </div>
                </div>
            </header>

            <section className='recents'>
              
              <div className='r_workspace'>
                <p className='r_name'>Недавние игры:</p>
                <div className='r_3divs'>
                  <div>
                    <div>
                      <button><p>Перейти</p></button>
                    </div>
                  </div>

                  <div>
                    <div>
                      <button><p>Перейти</p></button>
                    </div>
                  </div>

                  <div>
                    <div>
                      <button><p>Перейти</p></button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className='authors'>
                <div className='a_workspace'>
                    <p className='aw_title'>Основателя:</p>

                    <div className='aw_3divs'>
                        <div className='aw_1div'>
                            <div className='aw_divindiv'>
                              <div>
                                <div></div>
                                <p className='awp1'>NICKNAME</p>
                                <p className='awp2'>Информация об основателе, чем занимается человек</p>
                              </div>
                            </div>
                        </div>
                        <div className='aw_1div'>
                            <div className='aw_divindiv'>
                              <div>
                                <div></div>
                                <p className='awp1'>NICKNAME</p>
                                <p className='awp2'>Информация об основателе, чем занимается человек</p>
                              </div>
                            </div>
                        </div>
                        <div className='aw_1div'>
                            <div className='aw_divindiv'>
                              <div>
                                <div></div>
                                <p className='awp1'>NICKNAME</p>
                                <p className='awp2'>Информация об основателе, чем занимается человек</p>
                              </div>
                            </div>
                        </div>
                    </div>

                    <div className='learn_more'>
                      <button><p>Узнать больше</p> <img src={arrow} alt="" /></button>
                      <p>Lorem ipsum dolor sit amet, consec-tetur adipcing elit. Vestibulum sitam sagittis magna, id rho-nascus velit.</p>
                    </div>
                </div>
            </section>

            <section className='news'>
                <div className='news_workspace'>
                
                  <div className='news_notbd'>
                      <p className='news_title'>Новости:</p>

                      <div className='main_new'>
                        <div className='new_placeholder'>
                            <div></div>
                        </div>

                        <div className='new_details'>
                          <p className='nd1'>Новость:</p>
                          <p className='nd2'>Lorem ipsum dolor sit amet, consec-tetur adipcing elit. Vestibulum sitam sagittis magna, id rho-nascus velit.</p>
                          <button className='nd3'><p>Узнать больше</p> <img src={arrow} alt="" /></button>
                        </div>
                      </div>
                  </div>

                  <div className='news_bd'>
                    {news.map(news => (
                  <div key={news.id} className='news_t'>
                      <div></div>
                      <p className='bigNTTT'>Новости:</p>
                      <p className='whitenews'>{news.description}</p>
                  </div>
                    ))}
                  </div>
                  
                </div>
                
                

                
            </section>

            <section className='review'>
                <div className='r_workspace'>
                    <p className='r_title'>Отзывы:</p>

                    <div className='r_place'>
                      <div className='r_3'>
                        <div className='r_g'></div>
                        <div className='r_lg'></div>
                        <div className='r_g'></div>
                      </div>

                      <div className='r_itself'>
                        <div>
                          <div className='r_text'>
                            <p className='r_title'>Загаловок</p>
                            <p className='r_itext'>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum sit amet sagittis magna, id rhonascus velit. Nam euismod tristique ipsum, vitae vestibulum leo varius ac. Curabitur gravida purus volutpat neque tempor congue. Ut gravida est eu diam aliquet, vel scelerisque turpis sodales. Aenean non conguera felis, et facilisis quam. Pellentesque urna felis, lacinia vel mollis et, ultrices non urna.</p>
                            <div>
                              <p>NICKNAME</p>
                              <img src={stars} alt="" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                </div>
            </section>

            <footer>
                <div className='f_workspace'>
                  <div className='f_links'>
                    <img src={logo2} alt="" />
                    <div>
                        <div className='f_links1'>
                          <a href="">ГЛАВНАЯ</a>
                          <a href="">О НАС</a>
                          <a href="">КОНТАКТЫ</a>
                          <a href="">ИГРА</a>
                          <a href="">ЧАТ</a>
                          <a href="">КАБИНЕТ</a>
                        </div>

                        <div className='f_links1'>
                          <a href="">Главная</a>
                          <a className='fgr' href="">О нас</a>
                          <a className='fgr2' href="">О нас</a>
                          <a className='fgr3' href="">О нв</a>
                          <a className='fgr4' href="">О нв</a>
                          <a href="">О нв</a>
                        </div>
                    </div>
                  </div>

                  <div className='f_line'></div>

                  <p className='f_text'>633 Rue Saint-Joseph E, bureau 200, <br />Quebec QC G1K 3C1 Canada</p>
                </div>
            </footer>

            <form onSubmit={handleAdd}>
              <input
                type="text"
                placeholder="Введите описание новости"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            <button type="submit">Добавить новость</button>
          </form>
        </>
    )
}