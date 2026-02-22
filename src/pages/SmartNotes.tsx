import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { SUBJECTS } from '../types';
import type { Subject, GeneratedNote } from '../types';
import { MOCK_NOTES_CONTENT } from '../data/aiResponses';
import ReactMarkdown from 'react-markdown';
import { Loader2, FileText, Download } from 'lucide-react';

const noteTypes = ['Short Notes', 'Detailed Notes', 'Examples & Definitions', 'Formula Summaries'] as const;
type NoteType = typeof noteTypes[number];

const SmartNotes = () => {
    const { currentUser } = useAuth();
    const [selectedSubject, setSelectedSubject] = useState<Subject | ''>('');
    const [selectedType, setSelectedType] = useState<NoteType>('Detailed Notes');
    const [savedNotes, setSavedNotes] = useState<GeneratedNote[]>([]);
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);

    // The currently viewed note
    const [activeNote, setActiveNote] = useState<GeneratedNote | null>(null);

    const fetchNotes = async () => {
        if (!currentUser) return;
        setLoading(true);
        try {
            const q = query(
                collection(db, 'notes'),
                where('userId', '==', currentUser.uid)
            );
            const snapshot = await getDocs(q);
            let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GeneratedNote));
            // Sort client-side
            data = data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setSavedNotes(data);
        } catch (error) {
            console.error("Error fetching notes:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotes();
    }, [currentUser]);

    const handleGenerate = async () => {
        if (!currentUser || !selectedSubject) return alert("Please select a subject first.");

        setGenerating(true);

        // Simulate AI thinking delay
        setTimeout(async () => {
            const simulatedContent = MOCK_NOTES_CONTENT[selectedType] || MOCK_NOTES_CONTENT['Detailed Notes'];

            try {
                const newNoteRef = await addDoc(collection(db, 'notes'), {
                    userId: currentUser.uid,
                    subject: selectedSubject,
                    type: selectedType,
                    content: simulatedContent,
                    createdAt: new Date().toISOString()
                });

                const newNote: GeneratedNote = {
                    id: newNoteRef.id,
                    userId: currentUser.uid,
                    subject: selectedSubject,
                    type: selectedType,
                    content: simulatedContent,
                    createdAt: new Date().toISOString()
                };

                setSavedNotes(prev => [newNote, ...prev]);
                setActiveNote(newNote);
                setGenerating(false);
            } catch (error) {
                console.error("Error saving note:", error);
                setGenerating(false);
            }
        }, 2000); // 2 second mock delay
    };

    return (
        <div className="smart-notes-page">
            <div className="page-header">
                <h1 className="page-title text-gradient">Smart Notes Generator</h1>
                <p className="page-subtitle">Transform your raw uploaded materials into clean, structured, exam-ready notes.</p>
            </div>

            <div className="grid grid-cols-3" style={{ gridTemplateColumns: 'minmax(250px, 1fr) 2fr' }}>
                {/* Sidebar Controls */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="glass-panel" style={{ padding: '1.5rem' }}>
                        <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>Generate New</h3>

                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>1. Select Subject</label>
                        <select
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value as Subject)}
                            style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', borderRadius: '8px', background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'white' }}
                        >
                            <option value="" disabled>Choose subject...</option>
                            {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>

                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>2. Notes Format</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            {noteTypes.map(type => (
                                <button
                                    key={type}
                                    onClick={() => setSelectedType(type)}
                                    className={selectedType === type ? 'btn-primary' : 'btn-secondary'}
                                    style={{ padding: '0.5rem', fontSize: '0.875rem', textAlign: 'left' }}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={handleGenerate}
                            disabled={generating || !selectedSubject}
                            className="btn-primary"
                            style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
                        >
                            {generating ? <><Loader2 size={18} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} /> Processing...</> : 'Generate Notes'}
                        </button>
                    </div>

                    <div className="glass-panel" style={{ padding: '1.5rem', flex: 1, overflowY: 'auto' }}>
                        <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>Saved Notes</h3>
                        {loading ? (
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Loading...</p>
                        ) : savedNotes.length === 0 ? (
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No notes generated yet.</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {savedNotes.map(note => (
                                    <button
                                        key={note.id}
                                        onClick={() => setActiveNote(note)}
                                        style={{
                                            display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
                                            padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                                            background: activeNote?.id === note.id ? 'rgba(124, 58, 237, 0.2)' : 'var(--bg-elevated)',
                                            textAlign: 'left', transition: 'all 0.2s'
                                        }}
                                    >
                                        <span style={{ fontWeight: 500, fontSize: '0.875rem', marginBottom: '0.25rem' }}>{note.subject}</span>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)' }}>{note.type}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Content Viewer */}
                <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', minHeight: '600px' }}>
                    {activeNote ? (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                                <div>
                                    <h2 style={{ marginBottom: '0.5rem' }}>{activeNote.subject}</h2>
                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                        <span style={{ background: 'var(--accent-gradient)', padding: '0.25rem 0.75rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 600 }}>{activeNote.type}</span>
                                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{new Date(activeNote.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
                                    <Download size={18} /> Export
                                </button>
                            </div>

                            <div className="markdown-body" style={{ flex: 1, overflowY: 'auto', paddingRight: '1rem', lineHeight: '1.6' }}>
                                <ReactMarkdown>
                                    {activeNote.content}
                                </ReactMarkdown>
                            </div>
                        </>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                            <FileText size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p>Select a generated note from the sidebar or create a new one.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SmartNotes;
