import React,{useState}from'react';
import{Link,useNavigate}from'react-router-dom';
import{useAuth}from'../context/AuthContext';
import s from'./AuthPage.module.css';

const ROLES=[
  {id:'student',icon:'🎓',name:'Student',desc:'Access tasks & academic records'},
  {id:'teacher',icon:'📚',name:'Teacher',desc:'Assign tasks & manage students'},
];
const BRANCHES=[
  'Computer Science Engineering','Electrical Engineering','Mechanical Engineering',
  'Civil Engineering','Electronics & Communication','Software Engineering',
  'Artificial Intelligence & ML','Data Science','Cyber Security','Business Administration',
  'Mathematics','Physics','Chemistry','Biology','English Literature','Other (specify below)',
];

export default function RegisterPage(){
  const{register}=useAuth();const nav=useNavigate();
  const[step,setStep]=useState(1);
  const[form,setForm]=useState({role:'',name:'',email:'',password:'',confirmPassword:'',rollNumber:'',branch:'',branchCustom:'',teacherCode:''});
  const[err,setErr]=useState('');const[success,setSuccess]=useState('');
  const[loading,setLoading]=useState(false);const[showP,setShowP]=useState(false);

  const h=e=>{setErr('');setForm(f=>({...f,[e.target.name]:e.target.value}));};
  const selectRole=role=>{setForm(f=>({...f,role}));setErr('');};

  const next=()=>{
    if(!form.role)return setErr('Please select your role.');
    setErr('');setStep(2);
  };

  const submit=async e=>{
    e.preventDefault();setErr('');
    if(!form.name.trim())return setErr('Full name required.');
    if(form.name.trim().length<3)return setErr('Name must be at least 3 characters.');
    if(!form.email)return setErr('Email required.');
    if(!form.branch)return setErr('Please select your branch/department.');
    if(form.branch==='Other (specify below)'&&!form.branchCustom.trim())return setErr('Please specify your branch.');
    if(!form.password)return setErr('Password required.');
    if(form.password.length<6)return setErr('Password must be at least 6 characters.');
    if(form.password!==form.confirmPassword)return setErr('Passwords do not match.');
    if(form.role==='student'&&!form.rollNumber.trim())return setErr('Roll number required for students.');
    if(form.role==='teacher'&&!form.teacherCode)return setErr('Teacher verification code required.');
    setLoading(true);
    const r=await register(form);
    if(r.success){
      setSuccess('Registration successful! Redirecting to login...');
      setTimeout(()=>nav('/login'),1800);
    }else{setErr(r.error);setLoading(false);}
  };

  return(
    <div className={s.page}>
      <div className={s.blob1}/><div className={s.blob2}/>
      <div className={s.card}>
        <Link to="/" className={s.backLink}>← Back to home</Link>
        <div className={s.cardHead}>
          <div className={s.logoIcon}>E</div>
          <h1 className={s.title}>Create Account</h1>
          <p className={s.subtitle}>{step===1?'Choose your role':'Fill your details'}</p>
        </div>
        <div className={s.stepIndicator}>
          <div className={`${s.step} ${step===1?s.stepActive:''}`}/>
          <div className={`${s.step} ${step===2?s.stepActive:''}`}/>
        </div>
        {err&&<div className={s.errorBox}><span>✕</span>{err}</div>}
        {success&&<div className={s.successBox}><span>✓</span>{success}</div>}

        {step===1&&(
          <div className={s.form}>
            <div className={s.field}>
              <label className={s.label}>Select Your Role</label>
              <div className={s.roleGrid}>
                {ROLES.map(r=>(
                  <div key={r.id} className={`${s.roleCard} ${form.role===r.id?s.selected:''}`} onClick={()=>selectRole(r.id)}>
                    <div className={s.roleIcon}>{r.icon}</div>
                    <div className={s.roleName}>{r.name}</div>
                    <div className={s.roleDesc}>{r.desc}</div>
                  </div>
                ))}
              </div>
              <p className={s.hint}>⚠️ Admin accounts can only be created by the system administrator.</p>
            </div>
            <button type="button" className={s.submitBtn} onClick={next}>Continue →</button>
            <p className={s.switchTxt}>Already have account? <Link to="/login" className={s.switchLink}>Sign in</Link></p>
          </div>
        )}

        {step===2&&(
          <form onSubmit={submit} className={s.form}>
            <div className={s.field}>
              <label className={s.label}>Full Name</label>
              <input name="name" type="text" placeholder="Your full name" value={form.name} onChange={h} className={s.input}/>
            </div>
            <div className={s.field}>
              <label className={s.label}>Gmail Address</label>
              <input name="email" type="email" placeholder="yourname@gmail.com" value={form.email} onChange={h} className={s.input}/>
              <span className={s.hint}>Only @gmail.com accepted</span>
            </div>
            <div className={s.field}>
              <label className={s.label}>Branch / Department</label>
              <select name="branch" value={form.branch} onChange={h} className={s.select}>
                <option value="">Select branch...</option>
                {BRANCHES.map(b=><option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            {form.branch==='Other (specify below)'&&(
              <div className={s.field}>
                <label className={s.label}>Specify Your Branch</label>
                <input name="branchCustom" type="text" placeholder="e.g. Biotechnology" value={form.branchCustom} onChange={h} className={s.input}/>
              </div>
            )}
            {form.role==='student'&&(
              <div className={s.field}>
                <label className={s.label}>Roll Number</label>
                <input name="rollNumber" type="text" placeholder="e.g. 2024-CS-001" value={form.rollNumber} onChange={h} className={s.input}/>
              </div>
            )}
            {form.role==='teacher'&&(
              <div className={s.field}>
                <label className={s.label}>Teacher Verification Code</label>
                <input name="teacherCode" type="text" placeholder="Enter code from admin" value={form.teacherCode} onChange={h} className={s.input}/>
                <span className={s.hint}>Contact your administrator to get this code.</span>
              </div>
            )}
            <div className={s.field}>
              <label className={s.label}>Password</label>
              <div className={s.inputWrap}>
                <input name="password" type={showP?'text':'password'} placeholder="Min. 6 characters" value={form.password} onChange={h} className={`${s.input} ${s.inputWithBtn}`}/>
                <button type="button" className={s.eyeBtn} onClick={()=>setShowP(!showP)}>{showP?'🙈':'👁'}</button>
              </div>
            </div>
            <div className={s.field}>
              <label className={s.label}>Confirm Password</label>
              <input name="confirmPassword" type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={h} className={s.input}/>
            </div>
            <div style={{display:'flex',gap:10}}>
              <button type="button" onClick={()=>{setStep(1);setErr('');}}
                style={{background:'var(--surface)',color:'var(--text2)',border:'1px solid var(--border)',padding:'12px 18px',borderRadius:12,cursor:'pointer',fontFamily:'var(--font)',fontWeight:600}}>
                ←
              </button>
              <button type="submit" className={s.submitBtn} disabled={loading} style={{flex:1}}>
                {loading?<span className="spinner"/>:'Create Account →'}
              </button>
            </div>
            <p className={s.switchTxt}>Already have account? <Link to="/login" className={s.switchLink}>Sign in</Link></p>
          </form>
        )}
      </div>
    </div>
  );
}
