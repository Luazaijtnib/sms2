import React,{useState,useEffect,useMemo}from'react';
import{useAuth}from'../context/AuthContext';
import{supabase}from'../utils/supabase';
import s from'./GradesPage.module.css';
const SUBJECTS=['Mathematics','Physics','Chemistry','Biology','English','History','Computer Science','Arts','Physical Education'];
export default function GradesPage(){
  const{user}=useAuth();
  const[grades,setGrades]=useState([]);const[users,setUsers]=useState([]);
  const[loading,setLoading]=useState(true);const[showForm,setShowForm]=useState(false);
  const[form,setForm]=useState({studentId:'',subject:'',marks:'',remarks:''});
  const[err,setErr]=useState('');const[success,setSuccess]=useState('');const[saving,setSaving]=useState(false);
  const[fStu,setFStu]=useState('');const[fSub,setFSub]=useState('');
  const students=users.filter(u=>u.role==='student');
  useEffect(()=>{loadData();},[]);
  const loadData=async()=>{
    setLoading(true);
    const[{data:u},{data:g}]=await Promise.all([supabase.from('users').select('*'),supabase.from('grades').select('*').order('created_at',{ascending:false})]);
    setUsers(u||[]);setGrades(g||[]);setLoading(false);
  };
  const h=e=>{setErr('');setForm(f=>({...f,[e.target.name]:e.target.value}));};
  const submit=async e=>{
    e.preventDefault();setErr('');
    if(!form.studentId)return setErr('Select a student.');
    if(!form.subject)return setErr('Select a subject.');
    const m=Number(form.marks);
    if(!form.marks||isNaN(m)||m<0||m>100)return setErr('Marks must be 0–100.');
    if(grades.find(g=>g.student_id===form.studentId&&g.subject===form.subject))return setErr('Grade already exists for this student & subject.');
    setSaving(true);
    const{error}=await supabase.from('grades').insert([{id:'g_'+Date.now(),student_id:form.studentId,subject:form.subject,marks:m,remarks:form.remarks,added_by:user.id}]);
    if(error){setErr('Failed: '+error.message);setSaving(false);return;}
    setSuccess('Grade added!');setForm({studentId:'',subject:'',marks:'',remarks:''});setShowForm(false);setSaving(false);setTimeout(()=>setSuccess(''),3000);loadData();
  };
  const del=async id=>{
    if(!confirm('Delete grade?'))return;
    await supabase.from('grades').delete().eq('id',id);loadData();
  };
  const visible=useMemo(()=>{
    let g=grades;
    if(user.role==='student')g=g.filter(x=>x.student_id===user.id);
    if(fStu)g=g.filter(x=>x.student_id===fStu);
    if(fSub)g=g.filter(x=>x.subject===fSub);
    return g;
  },[grades,user,fStu,fSub]);
  const avg=visible.length?(visible.reduce((a,g)=>a+Number(g.marks),0)/visible.length).toFixed(1):null;
  const gc=m=>m>=80?'#10b981':m>=60?'#4f8ef7':m>=40?'#f59e0b':'#f43f5e';
  const gl=m=>m>=90?'A+':m>=80?'A':m>=70?'B':m>=60?'C':m>=50?'D':'F';
  const ini=n=>n?.split(' ').map(w=>w[0]).join('').slice(0,2)||'??';
  if(loading)return<div className={s.loading}><div className="spinner"/><p>Loading...</p></div>;
  return(
    <div className={s.page}>
      <div className={s.topRow}>
        <div><h2 className={s.pageTitle}>{user.role==='student'?'My Grades':'Grade Management'}</h2><p className={s.pageSub}>{visible.length} records{avg?` · Avg: ${avg}%`:''}</p></div>
        {user.role!=='student'&&<button className={s.addBtn} onClick={()=>setShowForm(!showForm)}>{showForm?'✕ Cancel':'+ Add Grade'}</button>}
      </div>
      {success&&<div className={s.successBox}><span>✓</span>{success}</div>}
      {showForm&&(
        <div className={s.formPanel}>
          <h3 className={s.formTitle}>Add Grade</h3>
          {err&&<div className={s.errorBox}><span>✕</span>{err}</div>}
          <form onSubmit={submit} className={s.formGrid}>
            <div className={s.field}><label className={s.lbl}>Student</label>
              <select name="studentId" value={form.studentId} onChange={h} className={s.sel}>
                <option value="">Select...</option>{students.map(st=><option key={st.id} value={st.id}>{st.name}</option>)}
              </select></div>
            <div className={s.field}><label className={s.lbl}>Subject</label>
              <select name="subject" value={form.subject} onChange={h} className={s.sel}>
                <option value="">Select...</option>{SUBJECTS.map(s=><option key={s} value={s}>{s}</option>)}
              </select></div>
            <div className={s.field}><label className={s.lbl}>Marks (0-100)</label><input name="marks" type="number" min="0" max="100" placeholder="85" value={form.marks} onChange={h} className={s.inp}/></div>
            <div className={s.field}><label className={s.lbl}>Remarks</label><input name="remarks" type="text" placeholder="Optional..." value={form.remarks} onChange={h} className={s.inp}/></div>
            <div className={s.formActions}><button type="submit" className={s.submitBtn} disabled={saving}>{saving?<span className="spinner"/>:'Save Grade'}</button></div>
          </form>
        </div>
      )}
      {user.role!=='student'&&(
        <div className={s.filters}>
          <select className={s.fSel} value={fStu} onChange={e=>setFStu(e.target.value)}><option value="">All Students</option>{students.map(st=><option key={st.id} value={st.id}>{st.name}</option>)}</select>
          <select className={s.fSel} value={fSub} onChange={e=>setFSub(e.target.value)}><option value="">All Subjects</option>{SUBJECTS.map(s=><option key={s} value={s}>{s}</option>)}</select>
        </div>
      )}
      {visible.length===0?<div className={s.empty}><div className={s.emptyIcon}>📊</div><p>No grades found.</p></div>
        :<div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr>{user.role!=='student'&&<th>Student</th>}<th>Subject</th><th>Marks</th><th>Grade</th><th>Remarks</th><th>Date</th>{user.role!=='student'&&<th>Action</th>}</tr></thead>
            <tbody>
              {visible.map((g,i)=>{
                const stu=users.find(u=>u.id===g.student_id);const m=Number(g.marks);const c=gc(m);
                return(
                  <tr key={g.id} className={s.tRow}>
                    {user.role!=='student'&&<td><div className={s.stuCell}><div className={s.miniAv}>{ini(stu?.name)}</div><div><div className={s.stuN}>{stu?.name||'?'}</div><div className={s.stuR}>{stu?.roll_number||''}</div></div></div></td>}
                    <td className={s.subCell}>{g.subject}</td>
                    <td><div className={s.mWrap}><div className={s.mBar}><div className={s.mFill} style={{width:`${m}%`,background:c}}/></div><span className={s.mNum} style={{color:c}}>{g.marks}%</span></div></td>
                    <td><span className={s.gBadge} style={{background:c+'20',color:c,border:`1px solid ${c}33`}}>{gl(m)}</span></td>
                    <td className={s.remCell}>{g.remarks||'—'}</td>
                    <td className={s.dateCell}>{new Date(g.created_at).toLocaleDateString()}</td>
                    {user.role!=='student'&&<td><button className={s.delBtn} onClick={()=>del(g.id)}>✕</button></td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>}
    </div>
  );
}
