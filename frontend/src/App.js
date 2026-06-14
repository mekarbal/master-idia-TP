import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate,Link } from 'react-router-dom';
import api from './axiosConfig';
import AuthForm from './components/AuthForm';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import TaskDetail from './components/TaskDetail';
import Header from './components/Header';
import Footer from './components/Footer';

import './App.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (token) {
        try {
          const tasksRes = await api.get('/tasks');
          setTasks(tasksRes.data);
          const userRes = await api.get('/auth/me');
          setUser(userRes.data);
        } catch (err) {
          console.error('Erreur lors de la récupération des données:', err);
          setToken('');
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };
    fetchUserData();
  }, [token]);

  const logout = () => {
    setToken('');
    localStorage.removeItem('token');
    setTasks([]);
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-body-bg">
        <p className="text-base-content/70">Chargement...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-body-bg">
        <Header onLogout={logout} tasks={tasks} user={user} />
        <main className="flex-grow pt-16">
          {!token ? (
            <Routes>
              <Route path="/" element={<AuthForm setToken={setToken} setUser={setUser} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          ) : (
            <div className="container mx-auto px-4">
<Routes>
  <Route
    path="/"
    element={
      <>
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-header-bg">Ma To-Do List</h1>
          <Link to="/tasks/new" className="btn btn-primary">
            + Nouvelle tâche
          </Link>
        </div>
        <TaskList tasks={tasks} setTasks={setTasks} />
      </>
    }
  />
  <Route path="/tasks/new" element={<TaskForm setTasks={setTasks} />} />
  <Route path="/tasks/:id" element={<TaskDetail />} />
  <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
            </div>
          )}
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;