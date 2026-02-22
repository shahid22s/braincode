import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import { db, storage } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { SUBJECTS } from '../types';
import type { FileMaterial, Subject } from '../types';
import { Folder, FileText, Trash2, ArrowLeft, Loader2, Plus, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const Library = () => {
    const { currentUser } = useAuth();
    const [materials, setMaterials] = useState<FileMaterial[]>([]);
    const [loading, setLoading] = useState(true);

    // State to track which subject folder is currently open. null means showing all folders.
    const [activeFolder, setActiveFolder] = useState<Subject | 'Unsorted - Review Later' | null>(null);

    const fetchMaterials = async () => {
        if (!currentUser) return;
        setLoading(true);
        try {
            const q = query(collection(db, 'materials'), where('userId', '==', currentUser.uid));
            const snapshot = await getDocs(q);
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FileMaterial));
            setMaterials(data);
        } catch (error) {
            console.error("Error fetching library materials:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMaterials();
    }, [currentUser]);

    const handleDelete = async (materialId: string, storagePath?: string) => {
        if (!confirm("Are you sure you want to permanently delete this material?")) return;

        try {
            await deleteDoc(doc(db, 'materials', materialId));

            if (storagePath) {
                const fileRef = ref(storage, storagePath);
                await deleteObject(fileRef);
            }

            setMaterials(prev => prev.filter(m => m.id !== materialId));
        } catch (error) {
            console.error("Error deleting material:", error);
            alert("Failed to delete material.");
        }
    };

    // Group materials by subject
    const groupedMaterials = materials.reduce((acc, current) => {
        const subject = current.subject || 'Unsorted - Review Later';
        if (!acc[subject]) {
            acc[subject] = [];
        }
        acc[subject].push(current);
        return acc;
    }, {} as Record<string, FileMaterial[]>);

    // Create a list of all subjects (including empty ones to show all subject folders)
    const allExpectedFolders = [...SUBJECTS, 'Unsorted - Review Later'];

    return (
        <div className="library-page" style={{ paddingBottom: '2rem' }}>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 className="page-title text-gradient">My Library</h1>
                    <p className="page-subtitle">Your uploaded materials securely organized into subjects.</p>
                </div>
                <Link to="/material" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Plus size={18} /> Upload Material
                </Link>
            </div>

            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
                    <Loader2 className="animate-spin text-secondary" size={32} />
                </div>
            ) : activeFolder === null ? (
                // FOLDER VIEW
                <div className="grid grid-cols-4" style={{ gap: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
                    {allExpectedFolders.map(subject => {
                        const fileCount = groupedMaterials[subject]?.length || 0;
                        return (
                            <button
                                key={subject}
                                onClick={() => setActiveFolder(subject as Subject | 'Unsorted - Review Later')}
                                className="glass-panel hover-effect"
                                style={{
                                    padding: '1.5rem',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '1rem',
                                    border: '1px solid var(--border-color)',
                                    background: 'var(--bg-elevated)',
                                    cursor: 'pointer',
                                    transition: 'transform 0.2s, border-color 0.2s'
                                }}
                            >
                                <Folder size={48} color={fileCount > 0 ? "var(--accent-primary)" : "var(--text-secondary)"} style={{ opacity: fileCount > 0 ? 1 : 0.4 }} />
                                <div style={{ textAlign: 'center' }}>
                                    <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{subject}</h3>
                                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>
                                        {fileCount} {fileCount === 1 ? 'item' : 'items'}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            ) : (
                // FILES IN FOLDER VIEW
                <div>
                    <button
                        onClick={() => setActiveFolder(null)}
                        className="btn-secondary"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}
                    >
                        <ArrowLeft size={16} /> Back to Folders
                    </button>

                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                            <Folder size={24} className="text-secondary" />
                            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{activeFolder}</h2>
                            <span style={{ marginLeft: 'auto', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                {groupedMaterials[activeFolder]?.length || 0} items
                            </span>
                        </div>

                        {!groupedMaterials[activeFolder] || groupedMaterials[activeFolder].length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
                                <FileText size={48} style={{ opacity: 0.2, margin: '0 auto 1rem auto' }} />
                                <p>No materials uploaded for this subject yet.</p>
                                <Link to="/material" style={{ color: 'var(--accent-primary)', fontSize: '0.875rem', marginTop: '0.5rem', display: 'inline-block' }}>Upload now</Link>
                            </div>
                        ) : (
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {groupedMaterials[activeFolder].map((mat) => (
                                    <li key={mat.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'var(--bg-color)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', overflow: 'hidden' }}>
                                            <div style={{ padding: '0.75rem', background: 'var(--bg-elevated)', borderRadius: '8px' }}>
                                                <FileText size={20} className="text-secondary" />
                                            </div>
                                            <div style={{ overflow: 'hidden' }}>
                                                <p style={{ fontWeight: 500, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '1rem' }}>{mat.name}</p>
                                                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0 0' }}>
                                                    Added: {new Date(mat.dateAdded).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                                            {mat.fileUrl && (
                                                <a href={mat.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <ExternalLink size={16} /> View
                                                </a>
                                            )}
                                            <button onClick={() => handleDelete(mat.id, mat.storagePath)} style={{ color: '#ef4444', padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '6px' }} title="Delete material">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Library;
