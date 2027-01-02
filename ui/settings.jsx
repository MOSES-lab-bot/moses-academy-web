import React,{useState} from 'react'
import {rows} from './languages'
export {rows}
export function Settings({lang,setLang,teachers,setTeachers,close}){
 const [tab,T]=useState('language'),[search,F]=useState(''),[name,N]=useState(''),[subject,S]=useState(''),[editing,E]=useState('')
 function submit(e){e.preventDefault();if(!name.trim()||!subject.trim())return
 const old=teachers.find(t=>t.id===editing)
 const item={id:editing||crypto.randomUUID(),name:name.trim(),subject:subject.trim(),notes:old?.notes||[]}
 setTeachers(editing?teachers.map(t=>t.id===editing?item:t):[...teachers,item]);N('');S('');E('')}
 return <div className="settingsBody"><div className="settingTabs"><button onClick={()=>T('language')}>语言 / Language</button><button onClick={()=>T('teachers')}>老师管理</button></div>
 {tab==='language'?<><input placeholder="搜索语言 / Search languages" value={search} onChange={e=>F(e.target.value)}/><div className="languageList">{rows.filter(r=>r.slice(0,2).join(' ').toLowerCase().includes(search.toLowerCase())).map(r=><button key={r[0]} onClick={()=>{setLang(r[0]);close()}}>{r[1]} {lang===r[0]?' ✓':''}</button>)}</div><small>语言切换覆盖导航和首页标题，课程表单等内容暂保留中文。</small></>:<>
 <form onSubmit={submit}><label>老师名称<input required value={name} onChange={e=>N(e.target.value)}/></label><label>专业与教学目标<input required value={subject} onChange={e=>S(e.target.value)}/></label><button className="accent">{editing?'保存修改':'添加老师'}</button></form>
 {teachers.map(t=><div className="teacherCard" key={t.id}><b>{t.name}</b><p>{t.subject}</p><button onClick={()=>{E(t.id);N(t.name);S(t.subject)}}>编辑</button> <button onClick={()=>{if(confirm('删除此老师及其专属知识库？'))setTeachers(teachers.filter(v=>v.id!==t.id))}}>删除</button>
 <details><summary>知识库 · {t.notes.length}</summary><textarea placeholder="添加知识资料，或查看教学记录" onBlur={e=>{const v=e.target.value.trim();if(v){setTeachers(teachers.map(x=>x.id===t.id?{...x,notes:[...x.notes,v]}:x));e.target.value=''}}}/>{t.notes.map((n,i)=><p key={i}>{n}</p>)}</details></div>)}</>}</div>
}
