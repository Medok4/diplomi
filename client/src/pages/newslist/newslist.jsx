import axios from 'axios';
import './newslist.scss'
import Nav_menu from '../../components/navmenu/navmenu';
import Footer from '../../components/footer/footer';
import Template from '../../assets/Template.jpg'
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const api = axios.create({
  baseURL: 'http://localhost:3001/api'
});

export default function Newslist(){

    const [news, setNews] = useState([])
    const {user} = useAuth()
    const [description, setDescription] = useState('')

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
            <Nav_menu/>
            <div className='news_space'>
                <div className='news_workspace'>
                  <p>Новости</p>
                    {news.map(news => (
                  <div key={news.id} className='news_t'>
                      <div></div>
                      
                      <Link to={'/news'} className='bigNTTT'>Новость:</Link>
                      <p className='whitenews'>{news.description}</p>
                  </div>
                    ))}
                </div>
                
                    

            </div>

            {user ? (
                      <>
                        {user.role === 'admin' && (
                          <form className='final' onSubmit={handleAdd}>
                              <input
                                type="text"
                                placeholder="Введите описание новости"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                              />
                            <button type="submit">Добавить новость</button>
                          </form> 
                        )}
                      </>
                    ) : (
                      <p></p>
                    )}
            <Footer/>
        </>
    )
}