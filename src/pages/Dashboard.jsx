import React,{useState,useEffect,useRef}from'react';
import{useNavigate}from'react-router-dom';
import{useAuth}from'../context/AuthContext';
import{supabase}from'../utils/supabase';
import{speakWelcome,getGreeting,shouldSpeakToday}from'../utils/voice';
import s from'./Dashboard.module.css';

export default function Dashboard(){
  const{user}=useAuth();
  const nav=useNavigate();
  const[users,setUsers]=useState([]);
  const[tasks,setTasks]=useState([]);
  const[grades,setGrades]=useState([]);
  const[attendance,setAttendance]=useState([]);
  const[greeting,setGreeting]=useState(getGreeting());
  const[loading,setLoading]=useState(true);
  const spokenRef=useRef(false);

  useEffect(()=>{
    loadData();
    const iv=setInterval(()=>setGreeting(getGreeting()),60000);
    return()=>clearInterval(iv);
  },[]);

  useEffect(()=>{
    if(user&&!spokenRef.current){
      spokenRef.current=true;
      setTimeout(()=>speakWelcome(user.name, user.id),800);
    }
  },[user]);

  const loadData=async()=>{
    setLoading(true);
    const[{data:u},{data:t},{data:g},{data:a}]=await Promise.all([
      supabase.from('users').select('*'),
      supabase.from('tasks').select('*'),
      supabase.from('grades').select('*'),
      supabase.from('attendance').select('*'),
    ]);
    setUsers(u||[]);setTasks(t||[]);setGrades(g||[]);setAttendance(a||[]);
    setLoading(false);
  };

  const students=users.filter(u=>u.role==='student');
  const teachers=users.filter(u=>u.role==='teacher'||u.role==='admin');
  const myTasks=tasks.filter(t=>t.student_id===user?.id);
  const myDone=myTasks.filter(t=>t.status==='completed');
  const myGrades=grades.filter(g=>g.student_id===user?.id);
  const myAvg=myGrades.length?(myGrades.reduce((a,g)=>a+Number(g.marks),0)/myGrades.length).toFixed(1):null;
  const myAttendance=attendance.filter(a=>a.student_id===user?.id);
  const presentDays=myAttendance.filter(a=>a.status==='present').length;

  const ROLE_C={admin:'#f59e0b',teacher:'#06b6d4',student:'#4f8ef7'};
  const rc=ROLE_C[user?.role]||'#4f8ef7';
  const ini=user?.name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
  const overdueTasks=tasks.filter(t=>t.student_id===user?.id&&t.status==='pending'&&new Date(t.end_date)<new Date());

  // Ticker members
  const tickerNames=students.map(s=>s.name).join('   •   ');

  const adminStats=[
    {icon:'👥',label:'Total Students',val:students.length,color:'#4f8ef7'},
    {icon:'📋',label:'Active Tasks',val:tasks.filter(t=>t.status==='pending').length,color:'#06d6a0'},
    {icon:'✅',label:'Completed',val:tasks.filter(t=>t.status==='completed').length,color:'#10b981'},
    {icon:'⚠️',label:'Overdue',val:tasks.filter(t=>t.status==='pending'&&new Date(t.end_date)<new Date()).length,color:'#f43f5e'},
  ];
  const studentStats=[
    {icon:'📋',label:'My Tasks',val:myTasks.length,color:'#4f8ef7'},
    {icon:'✅',label:'Completed',val:myDone.length,color:'#10b981'},
    {icon:'📊',label:'Avg Marks',val:myAvg?`${myAvg}%`:'—',color:'#7c3aed'},
    {icon:'✅',label:'Present Days',val:presentDays,color:'#06d6a0'},
    {icon:'⭐',label:'Points',val:user?.points||0,color:'#f59e0b'},
  ];
  const statsArr=user?.role==='student'?studentStats:adminStats;

  if(loading)return<div className={s.loading}><div className={s.loadSpinner}/><p>Loading...</p></div>;

  return(
    <div className={s.page}>
      {/* Ticker */}
      {students.length>0&&(
        <div className={s.tickerWrap}>
          <span className={s.tickerLabel}>👥 Team:</span>
          <div className={s.tickerTrack}>
            <span className={s.tickerInner}>{tickerNames}{'   •   '}{tickerNames}</span>
          </div>
        </div>
      )}

      {/* Hero greeting */}
      <div className={s.hero}>
        <div className={s.heroLeft}>
          <div className={s.greetRow}>
            <span className={s.greetEmoji}>{greeting.emoji}</span>
            <span className={s.greetTxt}>{greeting.text},</span>
          </div>
          <h1 className={s.heroName}>{user?.name}</h1>
          <span className={s.roleBadge} style={{background:rc+'22',color:rc,border:`1px solid ${rc}33`}}>
            {user?.role?.charAt(0).toUpperCase()+user?.role?.slice(1)}
          </span>
          {user?.role==='student'&&(
            <div className={s.pointsRow}>
              <span className={s.pointsStar}>⭐</span>
              <span className={s.pointsVal}>{user?.points||0}</span>
              <span className={s.pointsLbl}>points earned</span>
            </div>
          )}
        </div>
        <div className={s.heroAvatar} style={{background:`linear-gradient(135deg,${rc}cc,${rc}44)`}}>
          {user?.avatar_url
            ?<img src={user.avatar_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}}/>
            :ini}
        </div>
      </div>

      {/* Stats */}
      <div className={s.statsGrid}>
        {statsArr.map((st,i)=>(
          <div key={i} className={s.statCard} style={{'--c':st.color,animationDelay:`${i*0.07}s`}}>
            <div className={s.statIcon} style={{background:st.color+'20',color:st.color}}>{st.icon}</div>
            <div className={s.statVal}>{st.val}</div>
            <div className={s.statLbl}>{st.label}</div>
          </div>
        ))}
      </div>

      {/* Overdue warning for student */}
      {user?.role==='student'&&overdueTasks.length>0&&(
        <div className={s.overdueBox}>
          <span>⚠️</span>
          <span>You have <strong>{overdueTasks.length}</strong> overdue task{overdueTasks.length>1?'s':''}! Complete them as soon as possible.</span>
          <button className={s.overdueBtn} onClick={()=>nav('/my-tasks')}>View →</button>
        </div>
      )}

      <div className={s.grid2}>
        {/* Recent tasks */}
        <div className={s.panel}>
          <div className={s.panelHead}>
            <span className={s.panelTitle}>{user?.role==='student'?'My Recent Tasks':'Recent Tasks'}</span>
            <button className={s.panelLink} onClick={()=>nav(user?.role==='student'?'/my-tasks':'/assign-tasks')}>See all →</button>
          </div>
          {(user?.role==='student'?myTasks:tasks).slice(0,5).length===0
            ?<div className={s.empty}>No tasks yet.</div>
            :(user?.role==='student'?myTasks:tasks).slice(0,5).map((t,i)=>{
              const isOverdue=t.status==='pending'&&new Date(t.end_date)<new Date();
              const sc=t.status==='completed'?'#10b981':isOverdue?'#f43f5e':'#f59e0b';
              return(
                <div key={t.id} className={s.taskRow}>
                  <div className={s.taskDot} style={{background:sc}}/>
                  <div className={s.taskBody}>
                    <div className={s.taskName}>{t.title}</div>
                    <div className={s.taskMeta}>Due: {new Date(t.end_date).toLocaleDateString()}</div>
                  </div>
                  <span className={s.taskStatus} style={{background:sc+'20',color:sc}}>
                    {t.status==='completed'?'Done':isOverdue?'Overdue':'Pending'}
                  </span>
                </div>
              );
            })}
        </div>

        {/* Quick info */}
        <div className={s.panel}>
          <div className={s.panelHead}>
            <span className={s.panelTitle}>Quick Info</span>
            <button className={s.panelLink} onClick={()=>nav('/profile')}>Edit Profile →</button>
          </div>
          <div className={s.infoList}>
            {[
              {l:'Name',v:user?.name},
              {l:'Email',v:user?.email},
              {l:'Role',v:user?.role},
              user?.branch&&{l:'Branch',v:user.branch_custom||user.branch},
              user?.roll_number&&{l:'Roll No.',v:user.roll_number},
            ].filter(Boolean).map((r,i)=>(
              <div key={i} className={s.infoRow}>
                <span className={s.infoL}>{r.l}</span>
                <span className={s.infoV}>{r.v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Admin: recent registrations */}
      {user?.role!=='student'&&users.length>0&&(
        <div className={s.panel}>
          <div className={s.panelHead}>
            <span className={s.panelTitle}>Recent Registrations</span>
            <button className={s.panelLink} onClick={()=>nav('/students')}>Manage →</button>
          </div>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Branch</th><th>Joined</th></tr></thead>
              <tbody>
                {[...users].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,5).map((u,i)=>{
                  const c={admin:'#f59e0b',teacher:'#06b6d4',student:'#4f8ef7'}[u.role];
                  return(
                    <tr key={i}>
                      <td>{u.name}</td>
                      <td style={{color:'var(--text2)',fontSize:'0.8rem'}}>{u.email}</td>
                      <td><span style={{background:c+'22',color:c,padding:'2px 8px',borderRadius:6,fontSize:'0.7rem',fontWeight:700}}>{u.role}</span></td>
                      <td style={{color:'var(--text2)',fontSize:'0.8rem'}}>{u.branch_custom||u.branch||'—'}</td>
                      <td style={{color:'var(--text3)',fontSize:'0.78rem'}}>{new Date(u.created_at).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
