import React,{useState,useEffect}from'react';
import{useAuth}from'../context/AuthContext';
import{useNotifications}from'../context/NotificationContext';
import{supabase}from'../utils/supabase';
import s from'./AssignTasks.module.css';

export default function AssignTasks(){
  const{user}=useAuth();
  const{add,NOTIF_TYPES}=useNotifications();
  const[students,setStudents]=useState([]);
  const[tasks,setTasks]=useState([]);
  const[loading,setLoading]=useState(true);
  const[showForm,setShowForm]=useState(false);
  const[saving,setSaving]=useState(false);
  const[err,setErr]=useState('');
  const[success,setSuccess]=useState('');
  const[filterStudent,setFilterStudent]=useState('all');
  const[filterStatus,setFilterStatus]=useState('all');
  const[form,setForm]=useState({studentId:'',title:'',description:'',startDate:'',endDate:'',priority:'medium'});

  useEffect(()=>{loadData();},[]);

  const loadData=async()=>{
    setLoading(true);
    const[{data:u},{data:t}]=await Promise.all([
      supabase.from('users').select('*').eq('role','student').order('name'),
      supabase.from('tasks').select('*').order('created_at',{ascending:false}),
    ]);
    setStudents(u||[]);setTasks(t||[]);setLoading(false);
  };

  const h=e=>{setErr('');setForm(f=>({...f,[e.target.name]:e.target.value}));};

  const submit=async e=>{
    e.preventDefault();setErr('');
    if(!form.studentId)return setErr('Please select a student.');
    if(!form.title.trim())return setErr('Task title required.');
    if(!form.startDate)return setErr('Start date required.');
    if(!form.endDate)return setErr('End date required.');
    if(new Date(form.endDate)<new Date(form.startDate))return setErr('End date must be after start date.');
    setSaving(true);
    const newTask={
      id:'t_'+Date.now(),
      student_id:form.studentId,
      title:form.title.trim(),
      description:form.description.trim(),
      start_date:form.startDate,
      end_date:form.endDate,
      priority:form.priority,
      status:'pending',
      assigned_by:user.id,
      assigned_by_name:user.name,
      completed_at:null,
      delay_reason:null,
    };
    const{error}=await supabase.from('tasks').insert([newTask]);
    if(error){setErr('Failed: '+error.message);setSaving(false);return;}
    // Notify student
    await add(NOTIF_TYPES.TASK_ASSIGNED,`New task assigned: ${form.title}`,
      `${user.name} assigned you a task. Due: ${new Date(form.endDate).toLocaleDateString()}`,
      form.studentId);
    setSuccess('Task assigned successfully!');
    setForm({studentId:'',title:'',description:'',startDate:'',endDate:'',priority:'medium'});
    setShowForm(false);setSaving(false);
    setTimeout(()=>setSuccess(''),3000);
    loadData();
  };

  const deleteTask=async id=>{
    if(!confirm('Delete this task?'))return;
    await supabase.from('tasks').delete().eq('id',id);
    loadData();
  };

  const filtered=tasks.filter(t=>{
    if(filterStudent!=='all'&&t.student_id!==filterStudent)return false;
    if(filterStatus!=='all'&&t.status!==filterStatus)return false;
    return true;
  });

  const getStudent=id=>students.find(s=>s.id===id);
  const ini=name=>name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)||'??';

  const PRIORITY_C={high:'#f43f5e',medium:'#f59e0b',low:'#10b981'};
  const STATUS_C={pending:'#f59e0b',completed:'#10b981',overdue:'#f43f5e'};

  const getStatus=t=>{
    if(t.status==='completed')return'completed';
    if(new Date(t.end_date)<new Date())return'overdue';
    return'pending';
  };

  if(loading)return<div className={s.loading}><div className="spinner"/><p>Loading...</p></div>;

  return(
    <div className={s.page}>
      <div className={s.topRow}>
        <div>
          <h2 className={s.pageTitle}>Assign Tasks</h2>
          <p className={s.pageSub}>{tasks.length} total tasks · {tasks.filter(t=>t.status==='completed').length} completed</p>
        </div>
        <button className={s.addBtn} onClick={()=>setShowForm(!showForm)}>
          {showForm?'✕ Cancel':'+ Assign Task'}
        </button>
      </div>

      {success&&<div className={s.successBox}><span>✓</span>{success}</div>}

      {showForm&&(
        <div className={s.formCard}>
          <h3 className={s.formTitle}>📋 New Task Assignment</h3>
          {err&&<div className={s.errorBox}><span>✕</span>{err}</div>}
          <form onSubmit={submit} className={s.form}>
            <div className={s.formRow}>
              <div className={s.field}>
                <label className={s.lbl}>Assign To</label>
                <select name="studentId" value={form.studentId} onChange={h} className={s.sel}>
                  <option value="">Select student...</option>
                  {students.map(st=><option key={st.id} value={st.id}>{st.name} ({st.roll_number||st.email})</option>)}
                </select>
              </div>
              <div className={s.field}>
                <label className={s.lbl}>Priority</label>
                <select name="priority" value={form.priority} onChange={h} className={s.sel}>
                  <option value="high">🔴 High</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="low">🟢 Low</option>
                </select>
              </div>
            </div>
            <div className={s.field}>
              <label className={s.lbl}>Task Title</label>
              <input name="title" type="text" placeholder="Enter task title..." value={form.title} onChange={h} className={s.inp}/>
            </div>
            <div className={s.field}>
              <label className={s.lbl}>Description (optional)</label>
              <textarea name="description" placeholder="Task details, requirements..." value={form.description} onChange={h} className={s.textarea} rows={3}/>
            </div>
            <div className={s.formRow}>
              <div className={s.field}>
                <label className={s.lbl}>Start Date</label>
                <input name="startDate" type="date" value={form.startDate} onChange={h} className={s.inp}/>
              </div>
              <div className={s.field}>
                <label className={s.lbl}>End Date</label>
                <input name="endDate" type="date" value={form.endDate} onChange={h} className={s.inp}/>
              </div>
            </div>
            <button type="submit" className={s.submitBtn} disabled={saving}>
              {saving?<span className="spinner"/>:'📋 Assign Task'}
            </button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className={s.filters}>
        <select className={s.fSel} value={filterStudent} onChange={e=>setFilterStudent(e.target.value)}>
          <option value="all">All Students</option>
          {students.map(st=><option key={st.id} value={st.id}>{st.name}</option>)}
        </select>
        <select className={s.fSel} value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="overdue">Overdue</option>
        </select>
        <span className={s.countBadge}>{filtered.length} tasks</span>
      </div>

      {/* Tasks */}
      {filtered.length===0
        ?<div className={s.empty}><div className={s.emptyIcon}>📋</div><p>No tasks found.</p><span>Assign tasks using the button above.</span></div>
        :<div className={s.taskGrid}>
          {filtered.map((t,i)=>{
            const st=getStudent(t.student_id);
            const status=getStatus(t);
            const sc=STATUS_C[status];
            const pc=PRIORITY_C[t.priority];
            const daysLeft=Math.ceil((new Date(t.end_date)-new Date())/(1000*60*60*24));
            return(
              <div key={t.id} className={s.taskCard} style={{'--sc':sc,animationDelay:`${i*0.05}s`}}>
                <div className={s.taskCardHead}>
                  <div className={s.taskCardLeft}>
                    <div className={s.studentAv} title={st?.name}>
                      {st?.avatar_url
                        ?<img src={st.avatar_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}}/>
                        :ini(st?.name)}
                    </div>
                    <div>
                      <div className={s.studentName}>{st?.name||'Unknown'}</div>
                      <div className={s.studentRoll}>{st?.roll_number||st?.email}</div>
                    </div>
                  </div>
                  <div className={s.cardBadges}>
                    <span className={s.priorityBadge} style={{background:pc+'20',color:pc,border:`1px solid ${pc}33`}}>{t.priority}</span>
                    <span className={s.statusBadge} style={{background:sc+'20',color:sc,border:`1px solid ${sc}33`}}>{status}</span>
                  </div>
                </div>
                <div className={s.taskTitle}>{t.title}</div>
                {t.description&&<div className={s.taskDesc}>{t.description}</div>}
                <div className={s.taskDates}>
                  <span>📅 {new Date(t.start_date).toLocaleDateString()} → {new Date(t.end_date).toLocaleDateString()}</span>
                  {status==='pending'&&<span style={{color:daysLeft<3?'#f43f5e':daysLeft<7?'#f59e0b':'var(--text3)'}}>
                    {daysLeft<0?'Overdue':daysLeft===0?'Due today':`${daysLeft}d left`}
                  </span>}
                  {status==='completed'&&t.completed_at&&<span style={{color:'#10b981'}}>✓ {new Date(t.completed_at).toLocaleDateString()}</span>}
                </div>
                {t.delay_reason&&<div className={s.delayReason}><span>⚠️ Reason:</span> {t.delay_reason}</div>}
                <div className={s.taskCardFoot}>
                  <span className={s.assignedBy}>by {t.assigned_by_name}</span>
                  <button className={s.delBtn} onClick={()=>deleteTask(t.id)}>🗑 Delete</button>
                </div>
              </div>
            );
          })}
        </div>}
    </div>
  );
}
