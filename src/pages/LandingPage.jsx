import React from'react';
import{useNavigate}from'react-router-dom';
import s from'./LandingPage.module.css';
export default function LandingPage(){
  const nav=useNavigate();
  return(
    <div className={s.page}>
      <div className={s.blob1}/><div className={s.blob2}/><div className={s.blob3}/>
      <nav className={s.nav}>
        <div className={s.navLogo}><div className={s.logoIcon}>E</div><span>EduPortal</span></div>
        <div className={s.navActs}>
          <button className={s.btnGhost} onClick={()=>nav('/login')}>Sign In</button>
          <button className={s.btnPrimary} onClick={()=>nav('/register')}>Get Started</button>
        </div>
      </nav>
      <main className={s.hero}>
        <div className={s.tag}><span className={s.tagDot}/>Team Management Platform</div>
        <h1 className={s.heroTitle}>Manage Your<br/><span className={s.grad}>Academic Team</span><br/>Effortlessly</h1>
        <p className={s.heroSub}>Assign tasks, track progress, earn points. A unified portal for students, teachers, and administrators — built for 6-month projects.</p>
        <div className={s.heroActs}>
          <button className={s.btnHero} onClick={()=>nav('/register')}>Start Free Today <span>→</span></button>
          <button className={s.btnOutline} onClick={()=>nav('/login')}>Sign In</button>
        </div>
        <div className={s.stats}>
          {[{n:'3',l:'User Roles'},{n:'+5',l:'Early Points'},{n:'∞',l:'Team Members'},{n:'100%',l:'Free'}].map((st,i)=>(
            <div key={i} className={s.statCard}><div className={s.statNum}>{st.n}</div><div className={s.statLbl}>{st.l}</div></div>
          ))}
        </div>
        <div className={s.features}>
          {[
            {icon:'📋',t:'Task Management',d:'Assign daily/weekly/monthly tasks with deadlines to individual students.'},
            {icon:'⭐',t:'Points & Rankings',d:'Students earn 5 bonus points for early completion. Leaderboard tracks performance.'},
            {icon:'✅',t:'Auto Attendance',d:'Attendance is automatically marked when students complete their tasks.'},
            {icon:'🔔',t:'Notifications',d:'Real-time alerts for task assignments, grades, and announcements.'},
            {icon:'🎤',t:'AI Voice Welcome',d:'AI lady voice greets each user by name when they log in.'},
            {icon:'🔒',t:'Secure Roles',d:'Admin, Teacher, Student roles with strict access control. No loopholes.'},
          ].map((f,i)=>(
            <div key={i} className={s.featureCard} style={{animationDelay:`${i*0.1}s`}}>
              <div className={s.featureIcon}>{f.icon}</div>
              <div className={s.featureTitle}>{f.t}</div>
              <div className={s.featureDesc}>{f.d}</div>
            </div>
          ))}
        </div>
      </main>
      <footer className={s.footer}>© 2024 EduPortal Pro. Built for teams, designed for everyone.</footer>
    </div>
  );
}
