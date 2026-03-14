import React,{createContext,useContext,useState,useEffect,useCallback}from'react';
import{supabase}from'../utils/supabase';
import{useAuth}from'./AuthContext';
const Ctx=createContext(null);

const ICONS={grade_added:'📊',grade_deleted:'🗑',new_user:'👤',system:'⚙️',announcement:'📣',welcome:'🎉',task_assigned:'📋',task_overdue:'⚠️'};
const COLORS={grade_added:'#10b981',grade_deleted:'#f43f5e',new_user:'#4f8ef7',system:'#f59e0b',announcement:'#7c3aed',welcome:'#f59e0b',task_assigned:'#06d6a0',task_overdue:'#f43f5e'};

export const NOTIF_TYPES={GRADE_ADDED:'grade_added',GRADE_DELETED:'grade_deleted',NEW_USER:'new_user',SYSTEM:'system',ANNOUNCEMENT:'announcement',WELCOME:'welcome',TASK_ASSIGNED:'task_assigned',TASK_OVERDUE:'task_overdue'};

export function NotificationProvider({children}){
  const{user}=useAuth();
  const[notifications,setNotifications]=useState([]);
  const[panelOpen,setPanelOpen]=useState(false);

  const load=useCallback(async()=>{
    if(!user)return setNotifications([]);
    const{data}=await supabase.from('notifications').select('*').eq('user_id',user.id).order('created_at',{ascending:false}).limit(50);
    if(data)setNotifications(data);
  },[user?.id]);

  useEffect(()=>{load();const iv=setInterval(load,8000);return()=>clearInterval(iv);},[load]);

  useEffect(()=>{
    if(!user)return;
    const k=`welcomed_${user.id}`;
    if(localStorage.getItem(k))return;
    localStorage.setItem(k,'1');
    const n={id:'n_w_'+user.id,user_id:user.id,type:'welcome',title:'Welcome to EduPortal! 🎉',message:`Hi ${user.name}! Your account is ready.`,icon:'🎉',color:'#f59e0b',is_read:false};
    supabase.from('notifications').insert([n]).then(()=>load());
  },[user?.id]);

  const add=useCallback(async(type,title,message,targetId,meta={})=>{
    const uid=targetId||user?.id;if(!uid)return;
    const n={id:'n_'+Date.now()+'_'+Math.random().toString(36).slice(2,5),user_id:uid,type,title,message,icon:ICONS[type]||'🔔',color:COLORS[type]||'#4f8ef7',is_read:false,...meta};
    await supabase.from('notifications').insert([n]);
    if(uid===user?.id)load();
  },[user?.id,load]);

  const broadcast=useCallback(async(type,title,message,roles=[])=>{
    if(!user)return;
    const{data:all}=await supabase.from('users').select('id,role');
    const targets=(all||[]).filter(u=>!roles.length||roles.includes(u.role)).map(u=>u.id);
    if(!targets.length)return;
    const notifs=targets.map(uid=>({id:'n_'+Date.now()+'_'+uid+'_'+Math.random().toString(36).slice(2,4),user_id:uid,type,title,message,icon:ICONS[type]||'📣',color:COLORS[type]||'#7c3aed',is_read:false}));
    await supabase.from('notifications').insert(notifs);
    load();
  },[user?.id,load]);

  const markRead=async(id)=>{await supabase.from('notifications').update({is_read:true}).eq('id',id);setNotifications(p=>p.map(n=>n.id===id?{...n,is_read:true}:n));};
  const markAllRead=async()=>{if(!user)return;await supabase.from('notifications').update({is_read:true}).eq('user_id',user.id);setNotifications(p=>p.map(n=>({...n,is_read:true})));};
  const del=async(id)=>{await supabase.from('notifications').delete().eq('id',id);setNotifications(p=>p.filter(n=>n.id!==id));};
  const clearAll=async()=>{if(!user)return;await supabase.from('notifications').delete().eq('user_id',user.id);setNotifications([]);};

  const unreadCount=notifications.filter(n=>!n.is_read).length;

  return(
    <Ctx.Provider value={{notifications,unreadCount,panelOpen,setPanelOpen,add,broadcast,markRead,markAllRead,del,clearAll,NOTIF_TYPES}}>
      {children}
    </Ctx.Provider>
  );
}
export function useNotifications(){return useContext(Ctx);}
