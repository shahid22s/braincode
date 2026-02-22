import { useEffect, useState } from 'react';
import { FileText, Calendar, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import type { FileMaterial, Todo } from '../types';

const Dashboard = () => {
    const { currentUser } = useAuth();
    const [materials, setMaterials] = useState<FileMaterial[]>([]);
    const [todos, setTodos] = useState<Todo[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!currentUser) return;

            try {
                // Fetch recent materials
                const materialsRef = collection(db, 'materials');
                const mQuery = query(
                    materialsRef,
                    where('userId', '==', currentUser.uid)
                );
                const mSnapshot = await getDocs(mQuery);
                let mData = mSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FileMaterial));
                mData = mData.sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime()).slice(0, 5);
                setMaterials(mData);

                // Fetch upcoming todos
                const todosRef = collection(db, 'todos');
                const tQuery = query(
                    todosRef,
                    where('userId', '==', currentUser.uid)
                );
                const tSnapshot = await getDocs(tQuery);
                let tData = tSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Todo));

                // Sort by date, then push completed to bottom, then limit
                tData.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
                tData = tData.sort((a, b) => (a.completed === b.completed) ? 0 : a.completed ? 1 : -1).slice(0, 5);

                setTodos(tData);
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [currentUser]);

    return (
        <div className="dashboard-page">
            <div className="page-header">
                <h1 className="page-title text-gradient">Welcome to Braincode</h1>
                <p className="page-subtitle">Your study center is organized and ready.</p>
            </div>

            <div className="grid grid-cols-3">
                {/* Recent Materials */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Recent Materials</h3>
                    {loading ? (
                        <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
                    ) : materials.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {materials.map(m => (
                                <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--bg-elevated)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                                    <FileText size={16} className="text-secondary" />
                                    <div>
                                        <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>{m.name}</p>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{m.subject}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)' }}>
                            <p>No material saved yet.</p>
                            <Link to="/material" style={{ color: 'var(--accent-primary)', fontSize: '0.875rem', marginTop: '0.5rem', display: 'inline-block' }}>Upload now</Link>
                        </div>
                    )}
                </div>

                {/* Upcoming Tasks */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Upcoming Tasks</h3>
                    {loading ? (
                        <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
                    ) : todos.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {todos.map(t => (
                                <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--bg-elevated)', borderRadius: '8px', border: '1px solid var(--border-color)', opacity: t.completed ? 0.5 : 1 }}>
                                    <Calendar size={16} className="text-secondary" />
                                    <div>
                                        <p style={{ fontSize: '0.875rem', fontWeight: 500, textDecoration: t.completed ? 'line-through' : 'none' }}>{t.task}</p>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Due: {t.dueDate}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)' }}>
                            <p>No pending tasks!</p>
                            <Link to="/todos" style={{ color: 'var(--accent-primary)', fontSize: '0.875rem', marginTop: '0.5rem', display: 'inline-block' }}>Add a task</Link>
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Quick Actions</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', flex: 1 }}>Need to jump straight into studying or organizing?</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <Link to="/material" className="btn-primary" style={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem' }}>
                            <Plus size={18} /> Upload Material
                        </Link>
                        <Link to="/tutor" className="btn-secondary" style={{ textAlign: 'center', padding: '0.75rem' }}>
                            Ask AI Tutor
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
