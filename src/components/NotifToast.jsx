import React,{useState,useEffect,useRef}from'react';
import{useNotifications}from'../context/NotificationContext';
import s from'./NotifToast.module.css';
export default function NotifToast(){
  const{notifications}=useNotifications();
  const[toast,setToast]=useState(null);
  const[vis,setVis]=useState(false);
  const lastLen=useRef(null);
  useEffect(()=>{
    if(lastLen.current===null){lastLen.current=notifications.length;return;}
    if(notifications.length>lastLen.current){
      const n=notifications[0];
      if(n&&!n.is_read){
        setToast(n);setVis(true);
        const t=setTimeout(()=>{setVis(false);setTimeout(()=>setToast(null),400);},4000);
        lastLen.current=notifications.length;
        return()=>clearTimeout(t);
      }
    }
    lastLen.current=notifications.length;
  },[notifications.length]);
  if(!toast)return null;
  return(
    <div className={`${s.toast} ${vis?s.show:s.hide}`}>
      <div className={s.icon} style={{background:toast.color+'25',color:toast.color}}>{toast.icon}</div>
      <div className={s.body}>
        <div className={s.title}>{toast.title}</div>
        <div className={s.msg}>{toast.message}</div>
      </div>
      <button className={s.close} onClick={()=>{setVis(false);setTimeout(()=>setToast(null),400);}}>✕</button>
      <div className={s.prog} style={{background:toast.color}}/>
    </div>
  );
}
