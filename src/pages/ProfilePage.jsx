import React,{useState,useRef}from'react';
import{useAuth}from'../context/AuthContext';
import{supabase}from'../utils/supabase';
import s from'./ProfilePage.module.css';
const BRANCHES=['Computer Science Engineering','Electrical Engineering','Mechanical Engineering','Civil Engineering','Electronics & Communication','Software Engineering','Artificial Intelligence & ML','Data Science','Cyber Security','Business Administration','Mathematics','Physics','Chemistry','Biology','English Literature','Other (specify below)'];
export default function ProfilePage(){
  const{user,updateProfile,changePassword}=useAuth();
  const[editing,setEditing]=useState(false);
  const[form,setForm]=useState({name:user.name,branch:user.branch||'',branchCustom:user.branch_custom||''});
  const[pwForm,setPwForm]=useState({current:'',newPw:'',confirm:''});
  const[err,setErr]=useState('');const[pwErr,setPwErr]=useState('');
  const[success,setSuccess]=useState('');const[pwSuccess,setPwSuccess]=useState('');
  const[saving,setSaving]=useState(false);const[uploadingAvatar,setUploadingAvatar]=useState(false);
  const[showPw,setShowPw]=useState(false);
  const fileRef=useRef(null);
  const ini=user?.name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
  const ROLE_C={admin:'#f59e0b',teacher:'#06b6d4',student:'#4f8ef7'};
  const rc=ROLE_C[user?.role]||'#4f8ef7';

  const handleAvatar=async e=>{
    const file=e.target.files[0];if(!file)return;
    if(file.size>2*1024*1024)return alert('Image must be under 2MB');
    setUploadingAvatar(true);
    const reader=new FileReader();
    reader.onload=async ev=>{
      const base64=ev.target.result;
      await updateProfile({avatar_url:base64});
      setUploadingAvatar(false);
    };
    reader.readAsDataURL(file);
  };

  const saveProfile=async e=>{
    e.preventDefault();setErr('');
    if(!form.name.trim()||form.name.trim().length<3)return setErr('Name must be at least 3 characters.');
    if(form.branch==='Other (specify below)'&&!form.branchCustom.trim())return setErr('Please specify your branch.');
    setSaving(true);
    await updateProfile({name:form.name.trim(),branch:form.branch,branchCustom:form.branchCustom});
    setSuccess('Profile updated!');setEditing(false);setSaving(false);setTimeout(()=>setSuccess(''),3000);
  };

  const savePw=async e=>{
    e.preventDefault();setPwErr('');
    if(!pwForm.current)return setPwErr('Enter current password.');
    if(pwForm.newPw.length<6)return setPwErr('New password must be at least 6 characters.');
    if(pwForm.newPw!==pwForm.confirm)return setPwErr('Passwords do not match.');
    if(user.role==='admin')return setPwErr('Admin password cannot be changed here.');
    const r=await changePassword(pwForm.current,pwForm.newPw);
    if(!r.success)return setPwErr(r.error);
    setPwSuccess('Password changed!');setPwForm({current:'',newPw:'',confirm:''});setTimeout(()=>setPwSuccess(''),3000);
  };

  return(
    <div className={s.page}>
      {/* Profile card */}
      <div className={s.profileCard}>
        <div className={s.banner} style={{background:`linear-gradient(135deg,${rc}18,${rc}06)`,borderColor:`${rc}18`}}/>
        <div className={s.profileBody}>
          <div className={s.avatarWrap}>
            <div className={s.avatar} style={{background:`linear-gradient(135deg,${rc}cc,${rc}66)`}}>
              {user?.avatar_url
                ?<img src={user.avatar_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}}/>
                :ini}
            </div>
            <button className={s.avatarBtn} onClick={()=>fileRef.current?.click()} disabled={uploadingAvatar} title="Change photo">
              {uploadingAvatar?'⏳':'📷'}
            </button>
            <input ref={fileRef} type="file" accept="image/*" style={{display:'none'}} onChange={handleAvatar}/>
          </div>
          <div className={s.profileMeta}>
            <h2 className={s.profileName}>{user.name}</h2>
            <span className={s.profileEmail}>{user.email}</span>
            <div className={s.profileBadges}>
              <span className={s.roleBadge} style={{background:rc+'20',color:rc,border:`1px solid ${rc}33`}}>{user.role}</span>
              {(user.branch||user.branch_custom)&&<span className={s.branchBadge}>{user.branch_custom||user.branch}</span>}
            </div>
          </div>
          {user.role==='student'&&(
            <div className={s.profileStats}>
              <div className={s.pStat}><div className={s.pStatVal}>⭐ {user.points||0}</div><div className={s.pStatLbl}>Points</div></div>
            </div>
          )}
        </div>
      </div>

      <div className={s.grid2}>
        {/* Edit info */}
        <div className={s.panel}>
          <div className={s.panelHead}>
            <span className={s.panelTitle}>Personal Information</span>
            <button className={s.editBtn} onClick={()=>{setEditing(!editing);setErr('');}}>
              {editing?'✕ Cancel':'✎ Edit'}
            </button>
          </div>
          {success&&<div className={s.successBox}><span>✓</span>{success}</div>}
          {err&&<div className={s.errorBox}><span>✕</span>{err}</div>}
          {editing
            ?<form onSubmit={saveProfile} className={s.form}>
                <div className={s.field}><label className={s.lbl}>Full Name</label><input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} className={s.inp}/></div>
                <div className={s.field}><label className={s.lbl}>Branch / Department</label>
                  <select value={form.branch} onChange={e=>setForm(f=>({...f,branch:e.target.value}))} className={s.sel}>
                    <option value="">Select...</option>{BRANCHES.map(b=><option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                {form.branch==='Other (specify below)'&&(
                  <div className={s.field}><label className={s.lbl}>Specify Branch</label><input value={form.branchCustom} onChange={e=>setForm(f=>({...f,branchCustom:e.target.value}))} className={s.inp} placeholder="e.g. Biotechnology"/></div>
                )}
                <button type="submit" className={s.saveBtn} disabled={saving}>{saving?<span className="spinner"/>:'Save Changes'}</button>
              </form>
            :<div className={s.infoList}>
              {[{l:'Name',v:user.name},{l:'Email',v:user.email},{l:'Role',v:user.role},{l:'Branch',v:user.branch_custom||user.branch||'—'},user.roll_number&&{l:'Roll No.',v:user.roll_number}].filter(Boolean).map((r,i)=>(
                <div key={i} className={s.infoRow}><span className={s.infoL}>{r.l}</span><span className={s.infoV}>{r.v}</span></div>
              ))}
            </div>}
        </div>

        {/* Change password */}
        <div className={s.panel}>
          <div className={s.panelHead}><span className={s.panelTitle}>Change Password</span></div>
          {user.role==='admin'
            ?<div className={s.adminNote}>Admin passwords are managed by the system administrator.</div>
            :<>
              {pwSuccess&&<div className={s.successBox}><span>✓</span>{pwSuccess}</div>}
              {pwErr&&<div className={s.errorBox}><span>✕</span>{pwErr}</div>}
              <form onSubmit={savePw} className={s.form}>
                <div className={s.field}><label className={s.lbl}>Current Password</label>
                  <div className={s.inputWrap}>
                    <input type={showPw?'text':'password'} value={pwForm.current} onChange={e=>setPwForm(f=>({...f,current:e.target.value}))} className={`${s.inp} ${s.inputWithBtn}`} placeholder="••••••••"/>
                    <button type="button" className={s.eyeBtn} onClick={()=>setShowPw(!showPw)}>{showPw?'🙈':'👁'}</button>
                  </div>
                </div>
                <div className={s.field}><label className={s.lbl}>New Password</label><input type="password" value={pwForm.newPw} onChange={e=>setPwForm(f=>({...f,newPw:e.target.value}))} className={s.inp} placeholder="Min. 6 characters"/></div>
                <div className={s.field}><label className={s.lbl}>Confirm New</label><input type="password" value={pwForm.confirm} onChange={e=>setPwForm(f=>({...f,confirm:e.target.value}))} className={s.inp} placeholder="Re-enter"/></div>
                <button type="submit" className={s.saveBtn}>Update Password</button>
              </form>
            </>}
        </div>
      </div>
    </div>
  );
}
