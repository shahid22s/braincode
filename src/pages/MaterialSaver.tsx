import React, { useState, useEffect } from 'react';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db, storage } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { SUBJECTS } from '../types';
import type { Subject, FileMaterial } from '../types';
import { Trash2, FileText, Loader2 } from 'lucide-react';

const MaterialSaver = () => {
    const { currentUser } = useAuth();
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [materials, setMaterials] = useState<FileMaterial[]>([]);
    const [loadingMaterials, setLoadingMaterials] = useState(true);

    const fetchMaterials = async () => {
        if (!currentUser) return;
        setLoadingMaterials(true);
        try {
            const q = query(
                collection(db, 'materials'),
                where('userId', '==', currentUser.uid)
            );
            const snapshot = await getDocs(q);
            let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FileMaterial));
            // Sort client-side
            data = data.sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime());
            setMaterials(data);
        } catch (error) {
            console.error("Error fetching materials:", error);
        } finally {
            setLoadingMaterials(false);
        }
    };

    useEffect(() => {
        fetchMaterials();
    }, [currentUser]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file || !currentUser) return;
        setUploading(true);

        // Mock AI Classification: randomly pick one of the 8 subjects for the MVP
        const mockSubject = SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)] as Subject;

        const storageRef = ref(storage, `users/${currentUser.uid}/materials/${Date.now()}_${file.name}`);
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on('state_changed',
            (snapshot) => {
                const prog = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
                setProgress(prog);
            },
            (error) => {
                console.error("Upload error:", error);
                setUploading(false);
                alert("Upload failed.");
            },
            async () => {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);

                // Save to Firestore
                await addDoc(collection(db, 'materials'), {
                    userId: currentUser.uid,
                    name: file.name,
                    subject: mockSubject,
                    type: file.name.split('.').pop()?.toLowerCase() === 'pdf' ? 'pdf' : 'image',
                    fileUrl: downloadURL,
                    storagePath: storageRef.fullPath,
                    dateAdded: new Date().toISOString()
                });

                setFile(null);
                setProgress(0);
                setUploading(false);
                fetchMaterials(); // refresh the list
            }
        );
    };

    const handleDelete = async (materialId: string, storagePath?: string) => {
        if (!confirm("Are you sure you want to delete this material?")) return;

        try {
            // Delete from Firestore
            await deleteDoc(doc(db, 'materials', materialId));

            // Delete from Storage if we saved the path
            if (storagePath) {
                const fileRef = ref(storage, storagePath);
                await deleteObject(fileRef);
            }

            // Update local state directly
            setMaterials(prev => prev.filter(m => m.id !== materialId));
        } catch (error) {
            console.error("Error deleting material:", error);
            alert("Failed to delete material.");
        }
    };

    return (
        <div className="material-saver-page">
            <div className="page-header">
                <h1 className="page-title text-gradient">Material Saver</h1>
                <p className="page-subtitle">Auto-classify notes, PDFs, and images directly into your subjects.</p>
            </div>

            <div className="grid grid-cols-2">
                <div>
                    <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', border: '2px dashed var(--border-color)' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Upload Study Material</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.875rem' }}>Our AI will automatically scan and place this in the correct subject folder.</p>

                        <input
                            type="file"
                            id="file-upload"
                            style={{ display: 'none' }}
                            onChange={handleFileChange}
                        />

                        {!file ? (
                            <label htmlFor="file-upload" className="btn-primary" style={{ display: 'inline-block', cursor: 'pointer' }}>
                                Select File
                            </label>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ background: 'var(--bg-color)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem', maxWidth: '100%' }}>
                                    <FileText size={18} className="text-secondary" />
                                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                                </div>
                                <div style={{ display: 'flex', gap: '0.75rem' }}>
                                    <button onClick={() => setFile(null)} className="btn-secondary" disabled={uploading}>Cancel</button>
                                    <button onClick={handleUpload} className="btn-primary" disabled={uploading} style={{ minWidth: '120px' }}>
                                        {uploading ? `Uploading ${progress}%` : 'Upload'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <h3 style={{ marginBottom: '1rem' }}>Your Saved Materials</h3>
                    <div className="glass-panel" style={{ padding: '1.5rem', minHeight: '300px' }}>
                        {loadingMaterials ? (
                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100px', color: 'var(--text-secondary)' }}>
                                <Loader2 className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                            </div>
                        ) : materials.length === 0 ? (
                            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '2rem' }}>No materials uploaded yet.</p>
                        ) : (
                            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {materials.map((mat) => (
                                    <li key={mat.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'var(--bg-color)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
                                            <FileText size={20} className="text-secondary" style={{ flexShrink: 0 }} />
                                            <div style={{ overflow: 'hidden' }}>
                                                <p style={{ fontWeight: 500, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{mat.name}</p>
                                                <p style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', margin: 0 }}>{mat.subject}</p>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            {/* Optional: Add a View button that opens the storage URL */}
                                            {mat.fileUrl && (
                                                <a href={mat.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: '0.5rem', display: 'flex' }}>
                                                    View
                                                </a>
                                            )}
                                            <button onClick={() => handleDelete(mat.id, mat.storagePath)} style={{ color: '#ef4444', padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '6px' }}>
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MaterialSaver;
