export const SUBJECTS = [
    'Object-Oriented Programming Techniques (OOPT)',
    'OOPT Lab',
    'Digital Logic Design (DLD)',
    'DLD Lab',
    'Probability & Statistics',
    'Pakistan Studies',
    'Islamiyat',
    'Presentation & Communication Skills',
] as const;

export type Subject = typeof SUBJECTS[number];

export interface FileMaterial {
    id: string;
    name: string;
    subject: Subject | 'Unsorted - Review Later';
    topic?: string;
    type: 'pdf' | 'image' | 'text' | 'slides' | string;
    dateAdded: string;
    fileUrl?: string;
    storagePath?: string;
}

export interface Todo {
    id: string;
    userId?: string;
    task: string;
    subject: Subject;
    dueDate: string;
    completed: boolean;
    createdAt?: string;
}

export interface GeneratedNote {
    id: string;
    userId: string;
    subject: Subject;
    type: 'Short Notes' | 'Detailed Notes' | 'Examples & Definitions' | 'Formula Summaries';
    content: string;
    createdAt: string;
}
