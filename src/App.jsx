import React from 'react';
import{BrowserRouter,Routes,Route,Navigate}from'react-router-dom';
import{AuthProvider,useAuth}from'./context/AuthContext';
import{NotificationProvider}from'./context/NotificationContext';
import LandingPage from'./pages/LandingPage';
import LoginPage from'./pages/LoginPage';
import RegisterPage from'./pages/RegisterPage';
import Dashboard from'./pages/Dashboard';
import AssignTasks from'./pages/AssignTasks';
import MyTasks from'./pages/MyTasks';
import StudentsPage from'./pages/StudentsPage';
import GradesPage from'./pages/GradesPage';
import AttendancePage from'./pages/AttendancePage';
import RankingPage from'./pages/RankingPage';
import AnnouncementsPage from'./pages/AnnouncementsPage';
import ProfilePage from'./pages/ProfilePage';
import Layout from'./components/Layout';

function Protected({children,roles}){
  const{user,loading}=useAuth();
  if(loading)return<div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',color:'var(--accent)',fontFamily:'var(--font)',gap:12}}><div style={{width:32,height:32,border:'3px solid rgba(79,142,247,0.2)',borderTopColor:'var(--accent)',borderRadius:'50%',animation:'spin 0.8s linear infinite'}}/> Loading...</div>;
  if(!user)return<Navigate to="/login" replace/>;
  if(roles&&!roles.includes(user.role))return<Navigate to="/dashboard" replace/>;
  return children;
}
function Public({children}){
  const{user}=useAuth();
  if(user)return<Navigate to="/dashboard" replace/>;
  return children;
}
function W({children}){return<Layout>{children}</Layout>;}

export default function App(){
  return(
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage/>}/>
            <Route path="/login" element={<Public><LoginPage/></Public>}/>
            <Route path="/register" element={<Public><RegisterPage/></Public>}/>
            <Route path="/dashboard" element={<Protected><W><Dashboard/></W></Protected>}/>
            <Route path="/assign-tasks" element={<Protected roles={['admin','teacher']}><W><AssignTasks/></W></Protected>}/>
            <Route path="/my-tasks" element={<Protected roles={['student']}><W><MyTasks/></W></Protected>}/>
            <Route path="/students" element={<Protected roles={['admin','teacher']}><W><StudentsPage/></W></Protected>}/>
            <Route path="/grades" element={<Protected><W><GradesPage/></W></Protected>}/>
            <Route path="/attendance" element={<Protected><W><AttendancePage/></W></Protected>}/>
            <Route path="/ranking" element={<Protected><W><RankingPage/></W></Protected>}/>
            <Route path="/announcements" element={<Protected><W><AnnouncementsPage/></W></Protected>}/>
            <Route path="/profile" element={<Protected><W><ProfilePage/></W></Protected>}/>
            <Route path="*" element={<Navigate to="/" replace/>}/>
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}
