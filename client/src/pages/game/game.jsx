import axios from 'axios';
import './game.scss'
import Nav_menu from '../../components/navmenu/navmenu';
import Footer from '../../components/footer/footer';
import React, { useState, useEffect } from 'react';
import placeholder from '../../assets/coolimageomg.png'
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Game(){

    const {user} = useAuth()

    return(
        <>
            <Nav_menu/>
            <div className='news_itself'>
                <div className='news_i_workspace'>
                    <p className='n_title'>Code 6 Severity Cyan</p>
                    <img src={placeholder} alt="" />
                    <p className='placeholder'>Lorem ipsum dolor sit amet, consectetur adipisicing elit. Perspiciatis obcaecati, voluptatem eos reiciendis in, nesciunt reprehenderit amet iure quod odio, ratione earum sint assumenda cumque ut et facere. Est alias cumque pariatur quisquam iure eaque officiis quaerat impedit consequatur sunt ullam, facere aut dignissimos eius, repudiandae excepturi amet veniam. Voluptas doloremque commodi aut aperiam! Nulla quos voluptatum dicta dolore, asperiores pariatur numquam, rem cum est qui, voluptates saepe cumque quaerat veritatis a adipisci in non reiciendis sequi. Cupiditate facere, vel tempore perferendis maxime voluptas possimus delectus quas architecto culpa sit sapiente dolor qui libero neque, nihil excepturi quod recusandae ea perspiciatis aperiam minima eligendi dolores numquam! Excepturi, ut. Quos eum molestiae magnam illum, delectus voluptatibus aliquam libero. Vero voluptates porro quod dicta vel suscipit corrupti consequuntur cum itaque sunt est praesentium distinctio fuga cupiditate, ullam voluptatibus animi sequi incidunt quas! Ex eius accusamus delectus placeat, ipsum soluta porro eligendi enim aliquam incidunt blanditiis voluptatem sequi dolorum, expedita, id ipsam. Sit modi eos, ad minima odit obcaecati reiciendis reprehenderit accusamus ea laborum quam, optio maxime non dolore totam vel cumque. Provident voluptatem, corrupti repudiandae ullam accusamus reprehenderit amet obcaecati cupiditate non eum distinctio soluta praesentium, quidem maiores, dolores nihil deleniti tempora.</p>

                    {user ? (
                            <>
                                <div className='Review'>
                                    <input type="text" placeholder='Оставьте отзыв'/>
                                </div>
                            </>
                        ) : (
                            <>
                               <div className='newlinks'>
                                  <p>Чтобы оставить отзыв:</p>
                                  <div>
                                  <Link to={'/registration'}>Зарегистрируйтесь</Link>
                                  <p>или</p>
                                  <Link to={'/login'}>Войдите в аккаунт</Link>
                                </div>
                                </div>
                            </>
                        )}

                    
                </div>
                
                
            </div>
            <Footer/>
        </>
    )
}