import React,{useState,useEffect}from'react';
import{supabase}from'../utils/supabase';
import{useAuth}from'../context/AuthContext';
import s from'./RankingPage.module.css';

const MEDALS=['🥇','🥈','🥉'];
const TITLES=[
  {min:50,title:'🏆 Champion',color:'#f59e0b'},
  {min:30,title:'⭐ Expert',color:'#4f8ef7'},
  {min:15,title:'🌟 Rising Star',color:'#7c3aed'},
  {min:5,title:'🌱 Learner',color:'#10b981'},
  {min:0,title:'🔰 Beginner',color:'#94a3c0'},
];
const getTitle=pts=>TITLES.find(t=>pts>=t.min)||TITLES[TITLES.length-1];

export default function RankingPage(){
  const{user}=useAuth();
  const[students,setStudents]=useState([]);
  const[tasks,setTasks]=useState([]);
  const[loading,setLoading]=useState(true);

  useEffect(()=>{loadData();},[]);

  const loadData=async()=>{
    setLoading(true);
    const[{data:u},{data:t}]=await Promise.all([
      supabase.from('users').select('*').eq('role','student').order('points',{ascending:false}),
      supabase.from('tasks').select('*'),
    ]);
    setStudents(u||[]);setTasks(t||[]);setLoading(false);
  };

  const getStats=id=>{
    const mt=tasks.filter(t=>t.student_id===id);
    const done=mt.filter(t=>t.status==='completed');
    const early=done.filter(t=>new Date(t.completed_at)<=new Date(t.end_date));
    return{total:mt.length,done:done.length,early:early.length,pending:mt.filter(t=>t.status==='pending').length};
  };

  const myRank=students.findIndex(s=>s.id===user?.id)+1;
  const ini=name=>name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)||'??';

  if(loading)return<div className={s.loading}><div className="spinner"/><p>Loading rankings...</p></div>;

  const top3=students.slice(0,3);
  const rest=students.slice(3);

  return(
    <div className={s.page}>
      <div className={s.topRow}>
        <div>
          <h2 className={s.pageTitle}>🏆 Rankings</h2>
          <p className={s.pageSub}>Top performers based on points earned</p>
        </div>
        {user?.role==='student'&&myRank>0&&(
          <div className={s.myRankCard}>
            <span className={s.myRankLbl}>Your Rank</span>
            <span className={s.myRankVal}>#{myRank}</span>
            <span className={s.myRankPts}>⭐ {user?.points||0} pts</span>
          </div>
        )}
      </div>

      {/* Podium top 3 */}
      {top3.length>0&&(
        <div className={s.podiumWrap}>
          <div className={s.podiumTitle}>Top Performers</div>
          <div className={s.podium}>
            {/* 2nd */}
            {top3[1]&&(
              <div className={s.podiumCard} style={{animationDelay:'0.1s'}}>
                <div className={s.podiumMedal}>🥈</div>
                <div className={s.podiumAvatar} style={{background:'linear-gradient(135deg,#9ca3af,#6b7280)'}}>
                  {top3[1].avatar_url
                    ?<img src={top3[1].avatar_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}}/>
                    :ini(top3[1].name)}
                </div>
                <div className={s.podiumName}>{top3[1].name.split(' ')[0]}</div>
                <div className={s.podiumPts}>⭐ {top3[1].points||0}</div>
                <div className={s.podiumBar} style={{height:80,background:'linear-gradient(180deg,#9ca3af,#6b7280)'}}><span>#2</span></div>
              </div>
            )}
            {/* 1st */}
            {top3[0]&&(
              <div className={s.podiumCard} style={{animationDelay:'0s'}}>
                <div className={s.podiumCrown}>👑</div>
                <div className={s.podiumMedal}>🥇</div>
                <div className={s.podiumAvatar} style={{background:'linear-gradient(135deg,#f59e0b,#d97706)',width:72,height:72,fontSize:'1.3rem'}}>
                  {top3[0].avatar_url
                    ?<img src={top3[0].avatar_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}}/>
                    :ini(top3[0].name)}
                </div>
                <div className={s.podiumName}>{top3[0].name.split(' ')[0]}</div>
                <div className={s.podiumPts}>⭐ {top3[0].points||0}</div>
                <div className={s.podiumBar} style={{height:110,background:'linear-gradient(180deg,#f59e0b,#d97706)'}}><span>#1</span></div>
              </div>
            )}
            {/* 3rd */}
            {top3[2]&&(
              <div className={s.podiumCard} style={{animationDelay:'0.2s'}}>
                <div className={s.podiumMedal}>🥉</div>
                <div className={s.podiumAvatar} style={{background:'linear-gradient(135deg,#cd7f32,#a06020)'}}>
                  {top3[2].avatar_url
                    ?<img src={top3[2].avatar_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}}/>
                    :ini(top3[2].name)}
                </div>
                <div className={s.podiumName}>{top3[2].name.split(' ')[0]}</div>
                <div className={s.podiumPts}>⭐ {top3[2].points||0}</div>
                <div className={s.podiumBar} style={{height:60,background:'linear-gradient(180deg,#cd7f32,#a06020)'}}><span>#3</span></div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Full leaderboard */}
      <div className={s.leaderboard}>
        <div className={s.lbHead}>
          <span className={s.lbTitle}>Full Leaderboard</span>
          <span className={s.lbSub}>{students.length} students</span>
        </div>
        {students.length===0
          ?<div className={s.empty}><div className={s.emptyIcon}>🏆</div><p>No students registered yet.</p></div>
          :students.map((st,i)=>{
            const titleInfo=getTitle(st.points||0);
            const stats=getStats(st.id);
            const isMe=st.id===user?.id;
            const pct=stats.total?Math.round(stats.done/stats.total*100):0;
            return(
              <div key={st.id} className={`${s.lbRow} ${isMe?s.lbRowMe:''}`} style={{animationDelay:`${i*0.04}s`}}>
                <div className={s.lbRank}>
                  {i<3?<span className={s.lbMedal}>{MEDALS[i]}</span>:<span className={s.lbNum}>#{i+1}</span>}
                </div>
                <div className={s.lbAvatar} style={{background:`linear-gradient(135deg,${titleInfo.color}cc,${titleInfo.color}66)`}}>
                  {st.avatar_url
                    ?<img src={st.avatar_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}}/>
                    :ini(st.name)}
                </div>
                <div className={s.lbInfo}>
                  <div className={s.lbName}>{st.name}{isMe&&<span className={s.youBadge}>You</span>}</div>
                  <div className={s.lbMeta}>{st.branch_custom||st.branch||'—'}</div>
                  <span className={s.titleBadge} style={{background:titleInfo.color+'18',color:titleInfo.color}}>{titleInfo.title}</span>
                </div>
                <div className={s.lbStats}>
                  <div className={s.lbStatItem}><span className={s.lbStatV}>{stats.done}/{stats.total}</span><span className={s.lbStatL}>Tasks</span></div>
                  <div className={s.lbStatItem}><span className={s.lbStatV}>{stats.early}</span><span className={s.lbStatL}>Early</span></div>
                  <div className={s.lbStatItem}><span className={s.lbStatV}>{pct}%</span><span className={s.lbStatL}>Done</span></div>
                </div>
                <div className={s.lbPoints}>
                  <span className={s.lbPtsVal}>⭐ {st.points||0}</span>
                  <span className={s.lbPtsLbl}>points</span>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
