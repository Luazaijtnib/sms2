import React,{useEffect,useRef}from'react';
import{useNotifications}from'../context/NotificationContext';
import s from'./NotifPanel.module.css';

function ago(d){
  const diff=(Date.now()-new Date(d))/1000;
  if(diff<60)return'Just now';
  if(diff<3600)return`${Math.floor(diff/60)}m ago`;
  if(diff<86400)return`${Math.floor(diff/3600)}h ago`;
  return new Date(d).toLocaleDateString();
}

export default function NotifPanel({open,setOpen,unreadCount}){
  const{notifications,markRead,markAllRead,del,clearAll}=useNotifications();
  const ref=useRef(null);
  useEffect(()=>{
    const h=e=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false);};
    if(open)document.addEventListener('mousedown',h);
    return()=>document.removeEventListener('mousedown',h);
  },[open,setOpen]);

  return(
    <div className={s.wrap} ref={ref}>
      <button className={`${s.bell} ${open?s.bellActive:''}`} onClick={()=>setOpen(!open)}>
        <span>🔔</span>
        {unreadCount>0&&<span className={s.badge}>{unreadCount>9?'9+':unreadCount}</span>}
      </button>
      {open&&(
        <div className={s.panel}>
          <div className={s.head}>
            <div className={s.headL}>
              <span className={s.title}>Notifications</span>
              {unreadCount>0&&<span className={s.newBadge}>{unreadCount} new</span>}
            </div>
            <div style={{display:'flex',gap:6}}>
              {unreadCount>0&&<button className={s.actBtn} onClick={markAllRead}>✓ All</button>}
              {notifications.length>0&&<button className={`${s.actBtn} ${s.clearBtn}`} onClick={clearAll}>🗑</button>}
            </div>
          </div>
          <div className={s.list}>
            {notifications.length===0
              ?<div className={s.empty}><div style={{fontSize:'2rem',marginBottom:8,opacity:.4}}>🔔</div><p>No notifications</p></div>
              :notifications.map(n=>(
                <div key={n.id} className={`${s.item} ${!n.is_read?s.unread:''}`} onClick={()=>markRead(n.id)}>
                  <div className={s.iIcon} style={{background:n.color+'20',color:n.color}}>{n.icon}</div>
                  <div className={s.iBody}>
                    <div className={s.iTitle}>{n.title}</div>
                    <div className={s.iMsg}>{n.message}</div>
                    <div className={s.iTime}>{ago(n.created_at)}</div>
                  </div>
                  {!n.is_read&&<div className={s.dot} style={{background:n.color}}/>}
                  <button className={s.delBtn} onClick={e=>{e.stopPropagation();del(n.id);}}>✕</button>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
