// AttendancePage.jsx
import React,{useState,useEffect}from'react';
import{useAuth}from'../context/AuthContext';
import{supabase}from'../utils/supabase';
import s from'./AttendancePage.module.css';

export default function AttendancePage(){
  const{user}=useAuth();
  const[attendance,setAttendance]=useState([]);
  const[students,setStudents]=useState([]);
  const[loading,setLoading]=useState(true);
  const[selectedStudent,setSelectedStudent]=useState('all');

  useEffect(()=>{loadData();},[]);

  const loadData=async()=>{
    setLoading(true);
    const queries=[supabase.from('attendance').select('*').order('date',{ascending:false})];
    if(user.role!=='student') queries.push(supabase.from('users').select('*').eq('role','student').order('name'));
    const[{data:att},{data:stu}={}]=await Promise.all(queries);
    setAttendance(att||[]);
    if(stu) setStudents(stu);
    setLoading(false);
  };

  const myAtt=user.role==='student'?attendance.filter(a=>a.student_id===user.id):attendance;
  const filteredAtt=selectedStudent==='all'?myAtt:myAtt.filter(a=>a.student_id===selectedStudent);

  const getStudentStats=id=>{
    const att=attendance.filter(a=>a.student_id===id);
    const present=att.filter(a=>a.status==='present').length;
    return{total:att.length,present,pct:att.length?Math.round(present/att.length*100):0};
  };

  const ini=name=>name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)||'??';

  if(loading)return<div className={s.loading}><div className="spinner"/><p>Loading attendance...</p></div>;

  const myStats=getStudentStats(user.id);

  return(
    <div className={s.page}>
      <div className={s.topRow}>
        <div>
          <h2 className={s.pageTitle}>Attendance</h2>
          <p className={s.pageSub}>Automatically marked when tasks are completed</p>
        </div>
      </div>

      {user.role==='student'&&(
        <div className={s.statsRow}>
          {[
            {icon:'📅',label:'Total Days',val:myStats.total,color:'#4f8ef7'},
            {icon:'✅',label:'Present',val:myStats.present,color:'#10b981'},
            {icon:'📊',label:'Attendance %',val:`${myStats.pct}%`,color:myStats.pct>=75?'#10b981':myStats.pct>=50?'#f59e0b':'#f43f5e'},
          ].map((st,i)=>(
            <div key={i} className={s.statCard} style={{'--c':st.color}}>
              <div className={s.statIcon} style={{background:st.color+'20',color:st.color}}>{st.icon}</div>
              <div className={s.statVal}>{st.val}</div>
              <div className={s.statLbl}>{st.label}</div>
            </div>
          ))}
        </div>
      )}

      {user.role!=='student'&&(
        <>
          <div className={s.overviewGrid}>
            {students.map(st=>{
              const stats=getStudentStats(st.id);
              const c=stats.pct>=75?'#10b981':stats.pct>=50?'#f59e0b':'#f43f5e';
              return(
                <div key={st.id} className={s.stuCard} onClick={()=>setSelectedStudent(selectedStudent===st.id?'all':st.id)}>
                  <div className={s.stuAv}>{ini(st.name)}</div>
                  <div className={s.stuInfo}>
                    <div className={s.stuName}>{st.name}</div>
                    <div className={s.stuPct} style={{color:c}}>{stats.pct}% present</div>
                  </div>
                  <div className={s.stuProg}><div className={s.stuProgFill} style={{width:`${stats.pct}%`,background:c}}/></div>
                  <div className={s.stuDays}>{stats.present}/{stats.total} days</div>
                </div>
              );
            })}
          </div>
          {selectedStudent!=='all'&&(
            <div className={s.filterInfo}>
              Showing attendance for: <strong>{students.find(s=>s.id===selectedStudent)?.name}</strong>
              <button onClick={()=>setSelectedStudent('all')} className={s.clearFilter}>✕ Clear</button>
            </div>
          )}
        </>
      )}

      <div className={s.attList}>
        <div className={s.attListHead}>
          <span className={s.attListTitle}>Attendance Log ({filteredAtt.length} records)</span>
        </div>
        {filteredAtt.length===0
          ?<div className={s.empty}><div className={s.emptyIcon}>📅</div><p>No attendance records yet.</p><span>Records are created when tasks are completed.</span></div>
          :filteredAtt.slice(0,50).map((a,i)=>{
            const stu=students.find(s=>s.id===a.student_id);
            return(
              <div key={a.id} className={s.attRow}>
                {user.role!=='student'&&(
                  <div className={s.attAv}>{ini(stu?.name||user.name)}</div>
                )}
                {user.role!=='student'&&<div className={s.attName}>{stu?.name||'Unknown'}</div>}
                <div className={s.attDate}>📅 {new Date(a.date).toLocaleDateString('en-US',{weekday:'short',year:'numeric',month:'short',day:'numeric'})}</div>
                <span className={s.attStatus} style={{background:'rgba(16,185,129,0.12)',color:'#10b981'}}>✓ Present</span>
              </div>
            );
          })}
      </div>
    </div>
  );
}
