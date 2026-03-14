import React,{useState,useEffect}from'react';
import{Link,useLocation,useNavigate}from'react-router-dom';
import{useAuth}from'../context/AuthContext';
import{useNotifications}from'../context/NotificationContext';
import NotifPanel from'./NotifPanel';
import NotifToast from'./NotifToast';
import s from'./Layout.module.css';

const NAV_ADMIN=[
  {path:'/dashboard',icon:'⬡',label:'Dashboard'},
  {path:'/assign-tasks',icon:'📋',label:'Assign Tasks'},
  {path:'/students',icon:'◈',label:'Students'},
  {path:'/grades',icon:'📊',label:'Grades'},
  {path:'/attendance',icon:'✅',label:'Attendance'},
  {path:'/ranking',icon:'🏆',label:'Rankings'},
  {path:'/announcements',icon:'📣',label:'Announcements'},
  {path:'/profile',icon:'◎',label:'Profile'},
];
const NAV_STUDENT=[
  {path:'/dashboard',icon:'⬡',label:'Dashboard'},
  {path:'/my-tasks',icon:'📋',label:'My Tasks'},
  {path:'/grades',icon:'📊',label:'Grades'},
  {path:'/attendance',icon:'✅',label:'Attendance'},
  {path:'/ranking',icon:'🏆',label:'Rankings'},
  {path:'/announcements',icon:'📣',label:'Announcements'},
  {path:'/profile',icon:'◎',label:'Profile'},
];

export default function Layout({children}){
  const{user,logout}=useAuth();
  const{unreadCount}=useNotifications();
  const loc=useLocation();
  const nav=useNavigate();
  const[collapsed,setCollapsed]=useState(false);
  const[mobileOpen,setMobileOpen]=useState(false);
  const[notifOpen,setNotifOpen]=useState(false);

  const navItems=user?.role==='student'?NAV_STUDENT:NAV_ADMIN;
  const ini=user?.name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
  const ROLE_C={admin:'#f59e0b',teacher:'#06b6d4',student:'#4f8ef7'};
  const rc=ROLE_C[user?.role]||'#4f8ef7';

  useEffect(()=>{setMobileOpen(false);},[loc.pathname]);

  return(
    <div className={s.wrap}>
      {mobileOpen&&<div className={s.overlay} onClick={()=>setMobileOpen(false)}/>}

      <aside className={`${s.sidebar} ${collapsed?s.col:''} ${mobileOpen?s.mob:''}`}>
        <div className={s.sbTop}>
          <div className={s.logo}>
            <div className={s.logoIcon}>E</div>
            {!collapsed&&<span className={s.logoTxt}>EduPortal</span>}
          </div>
          <button className={s.colBtn} onClick={()=>setCollapsed(!collapsed)} aria-label="toggle">
            {collapsed?'›':'‹'}
          </button>
        </div>

        <div className={s.userCard}>
          <div className={s.uAvatar} style={{background:`linear-gradient(135deg,${rc}cc,${rc}66)`}}>
            {user?.avatar_url
              ?<img src={user.avatar_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}}/>
              :ini}
          </div>
          {!collapsed&&(
            <div className={s.uInfo}>
              <div className={s.uName}>{user?.name}</div>
              <span className={s.uRole} style={{background:rc+'22',color:rc,border:`1px solid ${rc}33`}}>
                {user?.role}
              </span>
              {user?.role==='student'&&(
                <div className={s.uPoints}>⭐ {user?.points||0} pts</div>
              )}
            </div>
          )}
        </div>

        <nav className={s.nav}>
          {navItems.map(item=>(
            <Link key={item.path} to={item.path}
              className={`${s.navItem} ${loc.pathname===item.path?s.active:''}`}>
              <span className={s.navIcon}>{item.icon}</span>
              {!collapsed&&<span className={s.navLbl}>{item.label}</span>}
              {!collapsed&&loc.pathname===item.path&&<span className={s.activeDot}/>}
            </Link>
          ))}
        </nav>

        <div className={s.sbBot}>
          <button className={s.logoutBtn} onClick={()=>{logout();nav('/');}}>
            <span>⏏</span>{!collapsed&&<span>Logout</span>}
          </button>
        </div>
      </aside>

      <div className={s.main}>
        <header className={s.topbar}>
          <button className={s.menuBtn} onClick={()=>setMobileOpen(true)}>☰</button>
          <h2 className={s.pageTitle}>
            {navItems.find(n=>n.path===loc.pathname)?.label||'Dashboard'}
          </h2>
          <div className={s.tbRight}>
            <NotifPanel open={notifOpen} setOpen={setNotifOpen} unreadCount={unreadCount}/>
            <div className={s.tbAvatar} style={{background:`linear-gradient(135deg,${rc}cc,${rc}66)`}}
              onClick={()=>nav('/profile')}>
              {user?.avatar_url
                ?<img src={user.avatar_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}}/>
                :ini}
            </div>
          </div>
        </header>
        <main className={s.content}>{children}</main>
      </div>
      <NotifToast/>
    </div>
  );
}
