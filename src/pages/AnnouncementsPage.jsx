import React,{useState,useEffect}from'react';
import{useAuth}from'../context/AuthContext';
import{useNotifications}from'../context/NotificationContext';
import{supabase}from'../utils/supabase';
import s from'./AnnouncementsPage.module.css';

const TARGETS=[
  {id:'all',    label:'Everyone',      icon:'⬡'},
  {id:'student',label:'Students Only', icon:'◈'},
  {id:'teacher',label:'Teachers Only', icon:'◉'},
];
const TC={all:'#7c3aed',student:'#4f8ef7',teacher:'#06b6d4'};

function ago(d){
  const diff=(Date.now()-new Date(d))/1000;
  if(diff<60)return'Just now';
  if(diff<3600)return`${Math.floor(diff/60)}m ago`;
  if(diff<86400)return`${Math.floor(diff/3600)}h ago`;
  return new Date(d).toLocaleDateString();
}

export default function AnnouncementsPage(){
  const{user}=useAuth();
  const{broadcast,NOTIF_TYPES}=useNotifications();
  const[list,setList]=useState([]);
  const[loading,setLoading]=useState(true);
  const[form,setForm]=useState({title:'',message:'',target:'all'});
  const[err,setErr]=useState('');
  const[success,setSuccess]=useState('');
  const[saving,setSaving]=useState(false);

  // Both admin AND teacher can send announcements
  const canSend = user.role==='admin' || user.role==='teacher';

  useEffect(()=>{loadData();},[]);

  const loadData=async()=>{
    setLoading(true);
    const{data}=await supabase.from('announcements').select('*').order('created_at',{ascending:false});
    setList(data||[]);
    setLoading(false);
  };

  const h=e=>{setErr('');setForm(f=>({...f,[e.target.name]:e.target.value}));};

  const submit=async e=>{
    e.preventDefault();setErr('');
    if(!form.title.trim())return setErr('Title is required.');
    if(!form.message.trim())return setErr('Message is required.');
    setSaving(true);
    const newA={
      id:'a_'+Date.now(),
      title:form.title.trim(),
      message:form.message.trim(),
      target:form.target,
      author_name:user.name,
      author_role:user.role,
    };
    const{error}=await supabase.from('announcements').insert([newA]);
    if(error){setErr('Failed: '+error.message);setSaving(false);return;}
    const roles=form.target==='all'
      ?['student','teacher','admin']
      :form.target==='student'?['student']:['teacher'];
    await broadcast(NOTIF_TYPES.ANNOUNCEMENT,`📣 ${form.title}`,form.message,roles);
    setSuccess(`Announcement sent to ${TARGETS.find(t=>t.id===form.target)?.label}!`);
    setForm({title:'',message:'',target:'all'});
    setSaving(false);
    setTimeout(()=>setSuccess(''),4000);
    loadData();
  };

  const del=async id=>{
    if(!confirm('Delete this announcement?'))return;
    await supabase.from('announcements').delete().eq('id',id);
    loadData();
  };

  // Students see 'all' + 'student' announcements
  // Teachers see 'all' + 'teacher' announcements
  // Admins see everything
  const visible=list.filter(a=>{
    if(user.role==='admin')return true;
    return a.target==='all'||a.target===user.role;
  });

  if(loading)return<div className={s.loading}><div className="spinner"/></div>;

  return(
    <div className={s.page}>
      <div className={s.topRow}>
        <div>
          <h2 className={s.pageTitle}>Announcements</h2>
          <p className={s.pageSub}>{visible.length} announcement{visible.length!==1?'s':''}</p>
        </div>
      </div>

      {/* Compose — admin AND teacher */}
      {canSend&&(
        <div className={s.compose}>
          <div className={s.composeTitle}>📣 Send Announcement</div>
          {err&&<div className={s.errorBox}><span>✕</span> {err}</div>}
          {success&&<div className={s.successBox}><span>✓</span> {success}</div>}
          <form onSubmit={submit} className={s.form}>
            <div className={s.formRow}>
              <div className={s.field} style={{flex:2}}>
                <label className={s.lbl}>Title</label>
                <input name="title" value={form.title} onChange={h} placeholder="Announcement title..." className={s.inp} maxLength={80}/>
              </div>
              <div className={s.field}>
                <label className={s.lbl}>Send To</label>
                <div className={s.targetGroup}>
                  {TARGETS.map(t=>(
                    <button key={t.id} type="button"
                      className={`${s.tBtn} ${form.target===t.id?s.tBtnActive:''}`}
                      style={form.target===t.id?{borderColor:TC[t.id],color:TC[t.id],background:TC[t.id]+'15'}:{}}
                      onClick={()=>setForm(f=>({...f,target:t.id}))}>
                      {t.icon} {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className={s.field}>
              <label className={s.lbl}>Message</label>
              <textarea
                name="message"
                value={form.message}
                onChange={h}
                placeholder="Write your announcement here..."
                className={s.textarea}
                rows={4}
                maxLength={1000}
              />
              <span className={s.charCount}>{form.message.length}/1000</span>
            </div>
            <button type="submit" className={s.sendBtn} disabled={saving}>
              {saving?<span className="spinner"/>:'📣 Send Announcement'}
            </button>
          </form>
        </div>
      )}

      {/* List */}
      {visible.length===0
        ?<div className={s.empty}>
          <div className={s.emptyIcon}>📣</div>
          <p>No announcements yet.</p>
          {!canSend&&<span>Check back later for updates.</span>}
        </div>
        :<div className={s.list}>
          {visible.map((a,i)=>(
            <div key={a.id} className={s.card} style={{animationDelay:`${i*0.05}s`}}>
              <div className={s.cardIcon} style={{background:TC[a.target]+'18',color:TC[a.target]}}>📣</div>
              <div className={s.cardBody}>
                <div className={s.cardTop}>
                  <span className={s.cardTitle}>{a.title}</span>
                  <div className={s.cardMeta}>
                    <span className={s.targetTag} style={{background:TC[a.target]+'15',color:TC[a.target],border:`1px solid ${TC[a.target]}28`}}>
                      {TARGETS.find(t=>t.id===a.target)?.label}
                    </span>
                    <span className={s.cardTime}>{ago(a.created_at)}</span>
                  </div>
                </div>
                <p className={s.cardMsg}>{a.message}</p>
                <div className={s.cardAuthor}>• By {a.author_name} · {a.author_role}</div>
              </div>
              {/* Admin can delete any; teacher can delete their own */}
              {(user.role==='admin'||(user.role==='teacher'&&a.author_name===user.name))&&(
                <button className={s.delBtn} onClick={()=>del(a.id)} title="Delete">✕</button>
              )}
            </div>
          ))}
        </div>}
    </div>
  );
}
