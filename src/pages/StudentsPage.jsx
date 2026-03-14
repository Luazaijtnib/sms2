import React,{useState,useEffect}from'react';
import{useAuth}from'../context/AuthContext';
import{supabase}from'../utils/supabase';
import s from'./StudentsPage.module.css';

export default function StudentsPage(){
  const{user}=useAuth();
  const[users,setUsers]=useState([]);
  const[tasks,setTasks]=useState([]);
  const[loading,setLoading]=useState(true);
  const[search,setSearch]=useState('');
  const[selected,setSelected]=useState(null);
  const[removing,setRemoving]=useState(null);

  useEffect(()=>{loadData();},[]);

  const loadData=async()=>{
    setLoading(true);
    const[{data:u},{data:t}]=await Promise.all([
      supabase.from('users').select('*').neq('role','admin').order('created_at',{ascending:false}),
      supabase.from('tasks').select('*'),
    ]);
    setUsers(u||[]);setTasks(t||[]);setLoading(false);
  };

  const removeStudent=async id=>{
    if(!confirm('Remove this user? They will no longer be able to login.'))return;
    setRemoving(id);
    await supabase.from('users').update({is_removed:true}).eq('id',id);
    if(selected?.id===id)setSelected(null);
    loadData();setRemoving(null);
  };

  const restoreStudent=async id=>{
    await supabase.from('users').update({is_removed:false}).eq('id',id);
    loadData();
  };

  const filtered=users.filter(u=>{
    const q=search.toLowerCase();
    return u.name.toLowerCase().includes(q)||u.email.toLowerCase().includes(q)||(u.roll_number||'').toLowerCase().includes(q);
  });

  const getStats=id=>{
    const mt=tasks.filter(t=>t.student_id===id);
    const done=mt.filter(t=>t.status==='completed');
    return{total:mt.length,done:done.length,pct:mt.length?Math.round(done.length/mt.length*100):0};
  };

  const ini=name=>name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)||'??';
  const ROLE_C={teacher:'#06b6d4',student:'#4f8ef7'};

  if(loading)return<div className={s.loading}><div className="spinner"/><p>Loading...</p></div>;

  return(
    <div className={s.page}>
      <div className={s.topRow}>
        <div>
          <h2 className={s.pageTitle}>Students & Teachers</h2>
          <p className={s.pageSub}>{filtered.length} of {users.length} members</p>
        </div>
      </div>

      <div className={s.searchWrap}>
        <span className={s.searchIcon}>🔍</span>
        <input type="text" placeholder="Search by name, email or roll number..." value={search} onChange={e=>setSearch(e.target.value)} className={s.searchInput}/>
      </div>

      <div className={s.layout}>
        <div className={s.listPanel}>
          {filtered.length===0
            ?<div className={s.empty}><div className={s.emptyIcon}>👥</div><p>No members found.</p></div>
            :<div className={s.userList}>
              {filtered.map((u,i)=>{
                const stats=getStats(u.id);
                const rc=ROLE_C[u.role]||'#4f8ef7';
                const task=tasks.find(t=>t.student_id===u.id&&t.status==='pending');
                return(
                  <div key={u.id} className={`${s.userRow} ${selected?.id===u.id?s.rowSelected:''} ${u.is_removed?s.rowRemoved:''}`}
                    onClick={()=>setSelected(selected?.id===u.id?null:u)} style={{animationDelay:`${i*0.04}s`}}>
                    <div className={s.userAv} style={{background:`linear-gradient(135deg,${rc}cc,${rc}55)`}}>
                      {u.avatar_url
                        ?<img src={u.avatar_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}}/>
                        :ini(u.name)}
                    </div>
                    <div className={s.userInfo}>
                      <div className={s.userName}>{u.name} {u.is_removed&&<span className={s.removedBadge}>Removed</span>}</div>
                      <div className={s.userEmail}>{u.email}</div>
                      {task&&<div className={s.taskPreview}>📋 {task.title.length>35?task.title.slice(0,35)+'…':task.title}</div>}
                    </div>
                    <div className={s.userRight}>
                      <span className={s.roleBadge} style={{background:rc+'20',color:rc}}>{u.role}</span>
                      {u.role==='student'&&<div className={s.miniProg}><div className={s.miniProgFill} style={{width:`${stats.pct}%`}}/></div>}
                      <span className={s.userPts}>⭐ {u.points||0}</span>
                    </div>
                    {!u.is_removed
                      ?<button className={s.removeBtn} disabled={removing===u.id} onClick={e=>{e.stopPropagation();removeStudent(u.id);}}>
                        {removing===u.id?<span className="spinner"/>:'🗑'}
                      </button>
                      :<button className={s.restoreBtn} onClick={e=>{e.stopPropagation();restoreStudent(u.id);}}>↩</button>}
                  </div>
                );
              })}
            </div>}
        </div>

        {selected&&(
          <div className={s.detailPanel}>
            <div className={s.detailHead}>
              <div className={s.detailAv} style={{background:`linear-gradient(135deg,${ROLE_C[selected.role]||'#4f8ef7'}cc,${ROLE_C[selected.role]||'#4f8ef7'}55)`}}>
                {selected.avatar_url
                  ?<img src={selected.avatar_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}}/>
                  :ini(selected.name)}
              </div>
              <div><div className={s.detailName}>{selected.name}</div><div className={s.detailEmail}>{selected.email}</div></div>
              <button className={s.closeBtn} onClick={()=>setSelected(null)}>✕</button>
            </div>
            <div className={s.detailInfo}>
              {[
                {l:'Role',v:selected.role},{l:'Branch',v:selected.branch_custom||selected.branch||'—'},
                {l:'Roll No.',v:selected.roll_number||'—'},{l:'Points',v:`⭐ ${selected.points||0}`},
                {l:'Status',v:selected.is_removed?'❌ Removed':'✅ Active'},
                {l:'Joined',v:new Date(selected.created_at).toLocaleDateString()},
              ].map((r,i)=>(
                <div key={i} className={s.infoRow}>
                  <span className={s.infoL}>{r.l}</span><span className={s.infoV}>{r.v}</span>
                </div>
              ))}
            </div>
            <div className={s.detailTasksTitle}>Assigned Tasks</div>
            {tasks.filter(t=>t.student_id===selected.id).length===0
              ?<p className={s.noTasks}>No tasks assigned.</p>
              :tasks.filter(t=>t.student_id===selected.id).map(t=>{
                const sc=t.status==='completed'?'#10b981':new Date(t.end_date)<new Date()?'#f43f5e':'#f59e0b';
                return(
                  <div key={t.id} className={s.detailTask}>
                    <div className={s.dtDot} style={{background:sc}}/>
                    <div className={s.dtBody}>
                      <div className={s.dtTitle}>{t.title}</div>
                      <div className={s.dtDate}>Due: {new Date(t.end_date).toLocaleDateString()}</div>
                    </div>
                    <span className={s.dtStatus} style={{color:sc,background:sc+'18'}}>{t.status}</span>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
