//server.js
const express = require("express")
const { Pool } = require("pg")
const cors = require("cors")
const bodyParser = require("body-parser")

const app = express()
app.use(bodyParser.json())
app.use(cors())

const pool = new Pool ({
    user: "postgres", 
    database: "postgres",
    host: "localhost",
    password: "1234",
    port: 5432
})

app.post("/register", async(req, res) => {
    const {login, password, fio, phone, email} = req.body
    const result = await pool.query(insert into users (login, password, fio, phone, email) values ($1, $2, $3, $4, $5) returning id, [login, password, fio, phone, email])
    res.json(result.rows[0])
})

app.post("/login", async(req, res) => {
    const {login, password} = req.body
    const result = await pool.query(select * from users where login = $1 and password = $2, [login, password])
    res.json(result.rows[0])
})

app.post("/requests", async(req, res) => {
    const {user_id, course, start_date, payment} = req.body
    const result = await pool.query(insert into requests (user_id, course, start_date, payment) values ($1, $2, $3, $4) returning *, [user_id, course, start_date, payment])
    res.json(result.rows[0])
})

app.get("/myrequests/:id", async(req, res) => {
    const result = await pool.query(select * from requests where user_id = $1, [req.params.id])
    res.json(result.rows)
})

app.put("/myrequests/:id", async(req, res) => {
    const result = await pool.query(update requests set review = $1 where id = $2 returning *, [req.body.review, req.params.id])
    res.json(result.rows[0])
})

app.post("/admin", async(req, res) => {
    const {login, password} = req.body
    if(login==="Admin26"&&password ==="Demo20")
    return res.json(true)
    res.json(false)
})

app.get("/adminpanel", async(req, res) => {
    const result = await pool.query(select * from requests order by id)
    res.json(result.rows)
})

app.put("/adminpanel/:id", async(req, res) => {
    const result = await pool.query(update requests set status = $1 where id = $2 returning *, [req.body.status, req.params.id])
    res.json(result.rows[0])
})

app.listen(5000, () => {
    console.log(Сервер попущен)
})

//Регистрация
import { useState } from "react"
import { post } from "./API"
import { useNavigate } from "react-router-dom"

export default function Register(){
    const [form, setForm] = useState({})
    const nav = useNavigate()
    async function change(e){
        setForm({...form,[e.target.id]:e.target.value})
    }
    async function send(){
        const res = await post("/register", {
            login: form.login,
            password: form.password,
            fio: form.fio,
            phone: form.phone,
            email: form.email,
        })
        if(res){
            alert("Пользователь создан")
            nav("/login")
        }
    }
    return(
        <>
            <div>
                <input type="text" id="login" placeholder="Логин" onChange={change}/>
                <input type="text" id="password" placeholder="Пароль" onChange={change}/>
                <input type="text" id="fio" placeholder="ФИО" onChange={change}/>
                <input type="text" id="phone" placeholder="Телефон" onChange={change}/>
                <input type="text" id="email" placeholder="Почта" onChange={change}/>
                <button onClick={send}>Отправить</button>
            </div>
        </>
    )
}

//Логин
import { useState } from "react"
import { post } from "./API"
import { useNavigate } from "react-router-dom"

export default function Login(){
    const [login, setlogin] = useState('')
    const [password, setPassword] = useState('')
    const nav = useNavigate()
    async function send(){
        const res = await post("/login", {
            login,
            password
        })
        if(res){
            localStorage.setItem('user', JSON.stringify(res))
            alert("Вы вошли")
            nav("/profile")
        }
    }
    return(
        <>
            <div>
                <input type="text" id="login" placeholder="Логин" onChange={e => setlogin(e.target.value)}/>
                <input type="text" id="password" placeholder="Пароль" onChange={e => setPassword(e.target.value)}/>
                <button onClick={send}>Отправить</button>
            </div>
        </>
    )
}

//Личный кабинет
import { useEffect, useState } from "react"
import { get, put } from "./API"
import {Link, useNavigate} from "react-router-dom"

export default function Profile(){
    const user = JSON.parse(localStorage.getItem('user'))
    const [requests, setRequests] = useState([])
    const nav = useNavigate()
    useEffect(()=>{
        load()
    }, [])
    async function load(){
        const res = await get("/myrequests/"+user.id)
        setRequests(res)
    }
    async function review(id){
        const text = prompt("Отзыв")
        await put("/myrequests/"+id, {
            review: text
        })
        load()
    }
    return(
        <>
            <div>
                <Link to="/request">Оставить заявку</Link>
                {requests.map(i=>
                    <div key={i.id}>
                        <p>{i.course}</p>
                        <p>{i.start_date}</p>
                        <p>{i.payment}</p>
                        <p>{i.sttus}</p>
                        <p>{i.review}</p>
                        <button onClick={() => review(i.id)}>Отзыв</button>
                    </div>
                )}
            </div>
        </>
    )
}

//Добавление реквеста
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { post } from "./API"

export default function Request(){
    const user = JSON.parse(localStorage.getItem('user'))
    const [course, setCourse] = useState('')
    const [startDate, setStartDate] = useState('')
    const [payment, setPayment] = useState('Наличные')
    const nav = useNavigate()
    async function send(){
        const res = await post("/requests", {
            user_id: user.id,
            course,
            start_date: startDate,
            payment
        })
        if(res){
            alert("Заявка отсавлена")
            nav("/profile")
        }
    }
    return(
        <>
            <div>
                <select name="" id="" onChange={e => setCourse(e.target.value)}>
                    <option>Аудитория</option>
                    <option>Коворкинг</option>
                    <option>Кинозал</option>
                </select>
                <input type="date" onChange={e => setStartDate(e.target.value)}/>
                <select name="" id="" onChange={e => setPayment(e.target.value)}>
                    <option>Наличные</option>
                    <option>Безнал</option>
                </select>
                <button onClick={send}>Отправить</button>
            </div>
        </>
    )
}

//Админ логин
import { useState } from "react"
import { post } from "./API"
import { useNavigate } from "react-router-dom"

export default function AdminLogin(){
    const [login, setlogin] = useState('')
    const [password, setPassword] = useState('')
    const nav = useNavigate()
    async function send(){
        const res = await post("/admin", {
            login,
            password
        })
        if(res){
            localStorage.setItem('admin', true)
            alert("Вы вошли")
            nav("/admin")
        }
    }
    return(
        <>
            <div>
                <input type="text" id="login" placeholder="Логин" onChange={e => setlogin(e.target.value)}/>
                <input type="text" id="password" placeholder="Пароль" onChange={e => setPassword(e.target.value)}/>
                <button onClick={send}>Отправить</button>
            </div>
        </>
    )
}

//Админпанель
import { useEffect, useState } from "react"
import { get, put } from "./API"
import {Link, useNavigate} from "react-router-dom"

export default function Admin(){
    const [requests, setRequests] = useState([])
    const nav = useNavigate()
    useEffect(()=>{
        load()
    }, [])
    async function load(){
        const res = await get("/adminpanel/")
        setRequests(res)
    }
    async function status(id, status){
        await put("/adminpanel/"+id, {
            status
        })
        load()
    }
    return(
        <>
            <div>
                <Link to="/request">Оставить заявку</Link>
                {requests.map(i=>
                    <div key={i.id}>
                        <p>{i.course}</p>
                        <p>{i.start_date}</p>
                        <p>{i.payment}</p>
                        <p>{i.status}</p>
                        <p>{i.review}</p>
                        <select name="" id="" onChange={e => status(i.id, e.target.value)}>
                            <option>Новая</option>
                            <option>Начато</option>
                            <option>Завершено</option>
                        </select>
                    </div>
                )}
            </div>
        </>
    )
}

//api.js
const API_URL = 'http://localhost:5000';

export async function post(url, data) {
  const res = await fetch(API_URL + url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function get(url) {
  const res = await fetch(API_URL + url);
  return res.json();
}

export async function put(url, data) {
  const res = await fetch(API_URL + url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}