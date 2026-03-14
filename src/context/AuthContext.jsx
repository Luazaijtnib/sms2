import React,{createContext,useContext,useState,useEffect,useCallback}from'react';
import{supabase}from'../utils/supabase';
const Ctx=createContext(null);

const ADMINS=[
  {id:'admin_1',email:'admin@school.edu',password:'Admin@123',name:'System Administrator',role:'admin'},
  {id:'admin_2',email:'principal@school.edu',password:'Principal@123',name:'School Principal',role:'admin'},
];

export function AuthProvider({children}){
  const[user,setUser]=useState(null);
  const[loading,setLoading]=useState(true);

  useEffect(()=>{
    const s=localStorage.getItem('edu_user');
    if(s){try{setUser(JSON.parse(s));}catch{}}
    setLoading(false);
  },[]);

  const login=async(email,password)=>{
    const adm=ADMINS.find(a=>a.email===email&&a.password===password);
    if(adm){const u={...adm};setUser(u);localStorage.setItem('edu_user',JSON.stringify(u));return{success:true,user:u};}
    try{
      const{data,error}=await supabase.from('users').select('*').eq('email',email).eq('password',password).single();
      if(error||!data)return{success:false,error:'Invalid email or password.'};
      if(data.is_removed)return{success:false,error:'Your account has been removed by admin.'};
      const u={...data};delete u.password;
      setUser(u);localStorage.setItem('edu_user',JSON.stringify(u));
      return{success:true,user:u};
    }catch{return{success:false,error:'Connection error.'};}
  };

  const register=async(data)=>{
    if(!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(data.email))
      return{success:false,error:'Only Gmail addresses accepted (@gmail.com).'};
    if(data.role==='admin')return{success:false,error:'Admin accounts cannot be self-registered.'};
    if(data.role==='teacher'&&data.teacherCode!=='TEACH2024')
      return{success:false,error:'Invalid teacher verification code.'};
    try{
      const{data:ex}=await supabase.from('users').select('id').eq('email',data.email).single();
      if(ex)return{success:false,error:'Email already registered.'};
      const nu={
        id:'u_'+Date.now(),name:data.name,email:data.email,password:data.password,
        role:data.role,roll_number:data.rollNumber||null,
        branch:data.branch||'',branch_custom:data.branchCustom||'',
        points:0,avatar_url:null,is_removed:false,
      };
      const{error}=await supabase.from('users').insert([nu]);
      if(error)return{success:false,error:'Registration failed: '+error.message};
      // notify admins
      const notifs=ADMINS.map(a=>({
        id:'n_'+Date.now()+'_'+a.id,user_id:a.id,type:'new_user',
        title:`New ${data.role} registered`,
        message:`${data.name} (${data.email}) joined.`,
        icon:'👤',color:'#4f8ef7',is_read:false,
      }));
      await supabase.from('notifications').insert(notifs);
      return{success:true};
    }catch{return{success:false,error:'Connection error.'};}
  };

  const logout=()=>{setUser(null);localStorage.removeItem('edu_user');};

  const updateProfile=async(updates)=>{
    const updated={...user,...updates};
    setUser(updated);localStorage.setItem('edu_user',JSON.stringify(updated));
    if(user.role!=='admin'){
      await supabase.from('users').update({
        name:updates.name,branch:updates.branch,
        branch_custom:updates.branchCustom,avatar_url:updates.avatar_url,
      }).eq('id',user.id);
    }
  };

  const changePassword=async(cur,nw)=>{
    const{data,error}=await supabase.from('users').select('id').eq('id',user.id).eq('password',cur).single();
    if(error||!data)return{success:false,error:'Current password incorrect.'};
    await supabase.from('users').update({password:nw}).eq('id',user.id);
    return{success:true};
  };

  const addPoints=useCallback(async(userId,pts)=>{
    const{data}=await supabase.from('users').select('points').eq('id',userId).single();
    const cur=data?.points||0;
    await supabase.from('users').update({points:cur+pts}).eq('id',userId);
    if(user&&user.id===userId)setUser(u=>({...u,points:cur+pts}));
  },[user]);

  return(
    <Ctx.Provider value={{user,loading,login,register,logout,updateProfile,changePassword,addPoints,ADMINS}}>
      {children}
    </Ctx.Provider>
  );
}
export function useAuth(){return useContext(Ctx);}
