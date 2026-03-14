import React,{useState,useEffect}from'react';
import{useAuth}from'../context/AuthContext';
import{useNotifications}from'../context/NotificationContext';
import{supabase}from'../utils/supabase';
import s from'./MyTasks.module.css';

export default function MyTasks(){
  const{user,addPoints}=useAuth();
  const{add,NOTIF_TYPES}=useNotifications();
  const[tasks,setTasks]=useState([]);
  const[loading,setLoading]=useState(true);
  const[filter,setFilter]=useState('all');
  const[completeModal,setCompleteModal]=useState(null);
  const[delayReason,setDelayReason]=useState('');
  const[completing,setCompleting]=useState(false);
  const[success,setSuccess]=useState('');

  useEffect(()=>{loadTasks();},[]);

  const loadTasks=async()=>{
    setLoading(true);
    const{data}=await supabase.from('tasks').select('*').eq('student_id',user.id).order('end_date',{ascending:true});
    setTasks(data||[]);setLoading(false);
  };

  const getStatus=t=>{
    if(t.status==='completed')return'completed';
    if(new Date(t.end_date)<new Date())return'overdue';
    return'pending';
  };

  const completeTask=async()=>{
    if(!completeModal)return;
    setCompleting(true);
    const isEarly=new Date()<=new Date(completeModal.end_date);
    const pts=isEarly?5:2;
    await supabase.from('tasks').update({
      status:'completed',
      completed_at:new Date().toISOString(),
      delay_reason:isEarly?null:(delayReason||'No reason provided'),
    }).eq('id',completeModal.id);

    // Add points
    await addPoints(user.id,pts);

    // Mark attendance for today
    const today=new Date().toISOString().split('T')[0];
    const{data:existing}=await supabase.from('attendance').select('id').eq('student_id',user.id).eq('date',today).single();
    if(!existing){
      await supabase.from('attendance').insert([{
        id:'att_'+Date.now(),student_id:user.id,date:today,status:'present',
      }]);
    }

    // Notify admins
    const{data:admins}=await supabase.from('users').select('id').neq('role','student');
    const ADMIN_IDS=['admin_1','admin_2'];
    const notifTargets=[...(admins||[]).map(a=>a.id),...ADMIN_IDS];
    for(const tid of notifTargets){
      await add('task_assigned',`Task completed: ${completeModal.title}`,
        `${user.name} completed "${completeModal.title}" ${isEarly?'(Early! +5pts)':'(+2pts)'}`,tid);
    }

    setSuccess(`Task completed! +${pts} points earned${isEarly?' 🎉 Early bonus!':''}`);
    setCompleteModal(null);setDelayReason('');setCompleting(false);
    setTimeout(()=>setSuccess(''),4000);
    loadTasks();
  };

  const filtered=tasks.filter(t=>{
    const st=getStatus(t);
    if(filter==='all')return true;
    return st===filter;
  });

  const PRIORITY_C={high:'#f43f5e',medium:'#f59e0b',low:'#10b981'};
  const STATUS_C={pending:'#f59e0b',completed:'#10b981',overdue:'#f43f5e'};
  const counts={all:tasks.length,pending:tasks.filter(t=>getStatus(t)==='pending').length,overdue:tasks.filter(t=>getStatus(t)==='overdue').length,completed:tasks.filter(t=>t.status==='completed').length};

  if(loading)return<div className={s.loading}><div className="spinner"/><p>Loading tasks...</p></div>;

  return(
    <div className={s.page}>
      <div className={s.topRow}>
        <div>
          <h2 className={s.pageTitle}>My Tasks</h2>
          <p className={s.pageSub}>{tasks.length} tasks assigned · <span style={{color:'var(--gold)'}}>⭐ {user?.points||0} points</span></p>
        </div>
      </div>

      {success&&<div className={s.successBox}><span>🎉</span>{success}</div>}

      {/* Points info */}
      <div className={s.pointsInfo}>
        <div className={s.pointCard}><span className={s.pointIcon}>⚡</span><div><div className={s.pointVal}>+5 pts</div><div className={s.pointLbl}>Complete before deadline</div></div></div>
        <div className={s.pointCard}><span className={s.pointIcon}>✓</span><div><div className={s.pointVal}>+2 pts</div><div className={s.pointLbl}>Complete after deadline</div></div></div>
        <div className={s.pointCard}><span className={s.pointIcon}>⭐</span><div><div className={s.pointVal}>{user?.points||0}</div><div className={s.pointLbl}>Your total points</div></div></div>
      </div>

      {/* Filter tabs */}
      <div className={s.tabs}>
        {[['all','All'],['pending','Pending'],['overdue','Overdue'],['completed','Done']].map(([v,l])=>(
          <button key={v} className={`${s.tab} ${filter===v?s.tabActive:''}`} onClick={()=>setFilter(v)}>
            {l} <span className={s.tabCount}>{counts[v]}</span>
          </button>
        ))}
      </div>

      {filtered.length===0
        ?<div className={s.empty}><div className={s.emptyIcon}>📋</div><p>{filter==='completed'?'No completed tasks yet.':filter==='overdue'?'No overdue tasks! 🎉':'No tasks found.'}</p></div>
        :<div className={s.taskList}>
          {filtered.map((t,i)=>{
            const status=getStatus(t);
            const sc=STATUS_C[status];
            const pc=PRIORITY_C[t.priority];
            const isEarly=new Date()<=new Date(t.end_date);
            const daysLeft=Math.ceil((new Date(t.end_date)-new Date())/(1000*60*60*24));
            return(
              <div key={t.id} className={s.taskCard} style={{'--sc':sc,animationDelay:`${i*0.05}s`}}>
                <div className={s.taskHead}>
                  <div className={s.taskBadges}>
                    <span className={s.pBadge} style={{background:pc+'18',color:pc}}>
                      {t.priority==='high'?'🔴':t.priority==='medium'?'🟡':'🟢'} {t.priority}
                    </span>
                    <span className={s.sBadge} style={{background:sc+'18',color:sc}}>{status}</span>
                  </div>
                  {status==='pending'&&(
                    <button className={s.completeBtn} onClick={()=>setCompleteModal(t)}>
                      ✓ Mark Complete
                    </button>
                  )}
                </div>
                <div className={s.taskTitle}>{t.title}</div>
                {t.description&&<div className={s.taskDesc}>{t.description}</div>}
                <div className={s.taskMeta}>
                  <span>📅 Start: {new Date(t.start_date).toLocaleDateString()}</span>
                  <span>⏰ Due: {new Date(t.end_date).toLocaleDateString()}</span>
                  {status==='pending'&&<span style={{color:daysLeft<0?'#f43f5e':daysLeft<3?'#f59e0b':'var(--text3)'}}>
                    {daysLeft<0?`${Math.abs(daysLeft)}d overdue`:daysLeft===0?'Due today':`${daysLeft}d left`}
                  </span>}
                  {status==='completed'&&<span style={{color:'#10b981'}}>✓ Done {new Date(t.completed_at).toLocaleDateString()}</span>}
                </div>
                {t.delay_reason&&<div className={s.reason}><strong>Delay reason:</strong> {t.delay_reason}</div>}
                <div className={s.assignedBy}>Assigned by: {t.assigned_by_name}</div>
              </div>
            );
          })}
        </div>}

      {/* Complete Modal */}
      {completeModal&&(
        <div className={s.modalOverlay} onClick={()=>setCompleteModal(null)}>
          <div className={s.modal} onClick={e=>e.stopPropagation()}>
            <h3 className={s.modalTitle}>Complete Task</h3>
            <p className={s.modalTask}>"{completeModal.title}"</p>
            {new Date()>new Date(completeModal.end_date)&&(
              <div className={s.modalLate}>
                <p>⚠️ This task is overdue. Please provide a reason:</p>
                <textarea className={s.reasonInput} placeholder="Why was this task delayed?" value={delayReason} onChange={e=>setDelayReason(e.target.value)} rows={3}/>
              </div>
            )}
            {new Date()<=new Date(completeModal.end_date)&&(
              <div className={s.modalEarly}><span>🎉</span><span>Early completion! You'll earn <strong>+5 bonus points!</strong></span></div>
            )}
            <div className={s.modalBtns}>
              <button className={s.modalCancel} onClick={()=>setCompleteModal(null)}>Cancel</button>
              <button className={s.modalConfirm} onClick={completeTask} disabled={completing}>
                {completing?<span className="spinner"/>:'✓ Confirm Complete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
