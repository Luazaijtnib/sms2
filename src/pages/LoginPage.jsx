import React,{useState}from'react';
import{Link,useNavigate}from'react-router-dom';
import{useAuth}from'../context/AuthContext';
import s from'./AuthPage.module.css';
export default function LoginPage(){
  const{login}=useAuth();const nav=useNavigate();
  const[form,setForm]=useState({email:'',password:''});
  const[err,setErr]=useState('');const[loading,setLoading]=useState(false);const[showP,setShowP]=useState(false);
  const h=e=>setForm(f=>({...f,[e.target.name]:e.target.value}));
  const submit=async e=>{
    e.preventDefault();setErr('');
    if(!form.email||!form.password)return setErr('Please fill all fields.');
    setLoading(true);
    const r=await login(form.email,form.password);
    if(r.success)nav('/dashboard');else setErr(r.error);
    setLoading(false);
  };
  return(
    <div className={s.page}>
      <div className={s.blob1}/><div className={s.blob2}/>
      <div className={s.card}>
        <Link to="/" className={s.backLink}>← Back to home</Link>
        <div className={s.cardHead}>
          <div className={s.logoIcon}>E</div>
          <h1 className={s.title}>Welcome back</h1>
          <p className={s.subtitle}>Sign in to your EduPortal account</p>
        </div>
        <div className={s.infoBox}>
          <span>ℹ️</span>
          <div><strong>Admin:</strong> admin@school.edu / Admin@123</div>
        </div>
        {err&&<div className={s.errorBox}><span>✕</span>{err}</div>}
        <form onSubmit={submit} className={s.form}>
          <div className={s.field}>
            <label className={s.label}>Gmail Address</label>
            <input name="email" type="email" placeholder="you@gmail.com" value={form.email} onChange={h} className={s.input} autoComplete="email"/>
          </div>
          <div className={s.field}>
            <label className={s.label}>Password</label>
            <div className={s.inputWrap}>
              <input name="password" type={showP?'text':'password'} placeholder="••••••••" value={form.password} onChange={h} className={`${s.input} ${s.inputWithBtn}`} autoComplete="current-password"/>
              <button type="button" className={s.eyeBtn} onClick={()=>setShowP(!showP)}>{showP?'🙈':'👁'}</button>
            </div>
          </div>
          <button type="submit" className={s.submitBtn} disabled={loading}>
            {loading?<span className="spinner"/>:'Sign In →'}
          </button>
        </form>
        <p className={s.switchTxt}>No account? <Link to="/register" className={s.switchLink}>Register here</Link></p>
      </div>
    </div>
  );
}
