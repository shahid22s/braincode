import { useState, useEffect } from 'react';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { SUBJECTS } from '../types';
import type { Subject, Todo } from '../types';
import { Trash2 } from 'lucide-react';

const TodoManager = () => {
    const { currentUser } = useAuth();
    const [todos, setTodos] = useState<Todo[]>([]);
    const [loading, setLoading] = useState(true);

    const [newTask, setNewTask] = useState('');
    const [newSubject, setNewSubject] = useState<Subject>(SUBJECTS[0]);
    const [newDate, setNewDate] = useState('');

    const fetchTodos = async () => {
        if (!currentUser) return;
        try {
            const q = query(
                collection(db, 'todos'),
                where('userId', '==', currentUser.uid)
            );
            const snapshot = await getDocs(q);
            let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Todo));

            // Sort client side to avoid Firebase composite index requirement
            data.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
            // Then push completed to bottom
            data = data.sort((a, b) => (a.completed === b.completed) ? 0 : a.completed ? 1 : -1);

            setTodos(data);
        } catch (error) {
            console.error("Error fetching todos:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTodos();
    }, [currentUser]);

    const handleAddTodo = async () => {
        if (!currentUser || !newTask.trim() || !newDate) return;

        try {
            await addDoc(collection(db, 'todos'), {
                userId: currentUser.uid,
                task: newTask.trim(),
                subject: newSubject,
                dueDate: newDate,
                completed: false,
                createdAt: new Date().toISOString()
            });

            setNewTask('');
            setNewDate('');
            fetchTodos();
        } catch (error) {
            console.error("Error adding todo:", error);
            alert("Failed to add task.");
        }
    };

    const toggleComplete = async (todo: Todo) => {
        try {
            const todoRef = doc(db, 'todos', todo.id);
            await updateDoc(todoRef, { completed: !todo.completed });

            // Update local state temporarily for snappy UI
            setTodos(prev => {
                const updated = prev.map(t => t.id === todo.id ? { ...t, completed: !t.completed } : t);
                return updated.sort((a, b) => (a.completed === b.completed) ? 0 : a.completed ? 1 : -1);
            });
        } catch (error) {
            console.error("Error updating todo:", error);
        }
    };

    const deleteTodo = async (id: string) => {
        try {
            await deleteDoc(doc(db, 'todos', id));
            setTodos(prev => prev.filter(t => t.id !== id));
        } catch (error) {
            console.error("Error deleting todo:", error);
        }
    };

    return (
        <div className="todo-page">
            <div className="page-header">
                <h1 className="page-title text-gradient">Todo & Assignment Manager</h1>
                <p className="page-subtitle">Centralized academic tasks with AI assistance.</p>
            </div>

            <div className="grid grid-cols-3">
                <div className="glass-panel" style={{ padding: '1.5rem', gridColumn: 'span 1' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Add Task</h3>
                    <input
                        type="text"
                        placeholder="Task title..."
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                        style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', borderRadius: '8px', background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'white' }}
                    />
                    <select
                        value={newSubject}
                        onChange={(e) => setNewSubject(e.target.value as Subject)}
                        style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', borderRadius: '8px', background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'white' }}
                    >
                        {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <input
                        type="date"
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                        style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', borderRadius: '8px', background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'white', colorScheme: 'dark' }}
                    />
                    <button onClick={handleAddTodo} className="btn-primary" style={{ width: '100%' }}>Add Task</button>
                </div>

                <div className="glass-panel" style={{ padding: '1.5rem', gridColumn: 'span 2' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Active Tasks</h3>
                    {loading ? (
                        <p style={{ color: 'var(--text-secondary)' }}>Loading tasks...</p>
                    ) : todos.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '2rem' }}>No tasks assigned! Enjoy your free time.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {todos.map(t => (
                                <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--bg-elevated)', borderRadius: '8px', border: '1px solid var(--border-color)', opacity: t.completed ? 0.6 : 1 }}>
                                    <input
                                        type="checkbox"
                                        checked={t.completed}
                                        onChange={() => toggleComplete(t)}
                                        style={{ width: 20, height: 20, cursor: 'pointer' }}
                                    />
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ margin: 0, textDecoration: t.completed ? 'line-through' : 'none' }}>{t.task}</h4>
                                        <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--accent-primary)' }}>{t.subject}</p>
                                    </div>
                                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t.dueDate}</span>
                                    <button onClick={() => deleteTodo(t.id)} style={{ color: '#ef4444', padding: '0.5rem', marginLeft: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '6px' }}>
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TodoManager;
