import { useState, useRef, useEffect } from 'react';
import { Bot, Send, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { MOCK_NOTES_CONTENT } from '../data/aiResponses';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
}

const MODES = [
    'General Assistant',
    'Explain Like I\'m a Beginner',
    'Exam-Focused',
    'Code-First (OOPT)',
    'Step-by-Step Math'
] as const;

type TutorMode = typeof MODES[number];

const AITutor = () => {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 'welcome',
            role: 'assistant',
            content: 'Hello! I am your Braincode AI Tutor. I can answer questions specifically about the subjects you\'ve uploaded materials for. How can I help you today?'
        }
    ]);
    const [input, setInput] = useState('');
    const [mode, setMode] = useState<TutorMode>('General Assistant');
    const [isTyping, setIsTyping] = useState(false);

    const endOfMessagesRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    const handleSend = () => {
        if (!input.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input.trim()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsTyping(true);

        // Simulate AI response logic
        setTimeout(() => {
            let aiResponseText = '';
            const lowerInput = userMessage.content.toLowerCase();

            if (mode === 'Code-First (OOPT)' || lowerInput.includes('oop') || lowerInput.includes('code')) {
                aiResponseText = MOCK_NOTES_CONTENT['Examples & Definitions'] + '\n\n*This is a contextual response based on your OOPT material.*';
            } else if (mode === 'Step-by-Step Math' || lowerInput.includes('math') || lowerInput.includes('stat')) {
                aiResponseText = MOCK_NOTES_CONTENT['Formula Summaries'] + '\n\n*Does this help clarify the calculations?*';
            } else if (mode === 'Explain Like I\'m a Beginner') {
                aiResponseText = 'Let me break that down very simply: Imagine you have a box (an object). Inside that box are your toys (data). Only you have the key to open the box (methods). That\'s basically what Encapsulation means in programming!';
            } else {
                aiResponseText = `Based on your materials, here is what I found regarding "${userMessage.content}":\n\n` + MOCK_NOTES_CONTENT['Short Notes'];
            }

            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: aiResponseText
            };

            setMessages(prev => [...prev, aiMessage]);
            setIsTyping(false);
        }, 1500 + Math.random() * 1000); // 1.5 to 2.5 second delay
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    };

    return (
        <div className="tutor-page" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 2rem)', padding: '1rem', boxSizing: 'border-box' }}>
            <div className="page-header" style={{ marginBottom: '1rem' }}>
                <h1 className="page-title text-gradient">AI Tutor</h1>
                <p className="page-subtitle" style={{ margin: 0 }}>Context-Aware Chat trained on your syllabus.</p>
            </div>

            <div className="grid grid-cols-4" style={{ flex: 1, gap: '1.5rem', minHeight: 0 }}>
                {/* Settings Sidebar */}
                <div className="glass-panel" style={{ padding: '1.5rem', gridColumn: 'span 1', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
                    <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Bot size={20} className="text-secondary" /> Tutor Settings
                    </h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Change how the AI explains concepts.</p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {MODES.map(m => (
                            <button
                                key={m}
                                onClick={() => setMode(m)}
                                className={mode === m ? 'btn-primary' : 'btn-secondary'}
                                style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.875rem' }}
                            >
                                {m}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Chat Window */}
                <div className="glass-panel" style={{ gridColumn: 'span 3', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

                    {/* Chat History */}
                    <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {messages.map(msg => (
                            <div key={msg.id} style={{
                                display: 'flex',
                                gap: '1rem',
                                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                                alignItems: 'flex-start'
                            }}>
                                <div style={{
                                    width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                                    background: msg.role === 'user' ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    border: '1px solid var(--border-color)'
                                }}>
                                    {msg.role === 'user' ? <User size={18} color="white" /> : <Bot size={18} className="text-secondary" />}
                                </div>
                                <div style={{
                                    maxWidth: '80%', padding: '1rem', borderRadius: '12px',
                                    background: msg.role === 'user' ? 'var(--accent-gradient)' : 'var(--bg-color)',
                                    border: msg.role === 'assistant' ? '1px solid var(--border-color)' : 'none',
                                    color: 'white', fontSize: '0.9375rem'
                                }}>
                                    {msg.role === 'assistant' ? (
                                        <div className="markdown-body" style={{ margin: 0 }}>
                                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                                        </div>
                                    ) : (
                                        msg.content
                                    )}
                                </div>
                            </div>
                        ))}

                        {isTyping && (
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)' }}>
                                    <Bot size={18} className="text-secondary" />
                                </div>
                                <div style={{ padding: '1rem', borderRadius: '12px', background: 'var(--bg-color)', border: '1px solid var(--border-color)' }}>
                                    <span style={{ display: 'flex', gap: '0.25rem' }}>
                                        <span className="typing-dot">.</span><span className="typing-dot" style={{ animationDelay: '0.2s' }}>.</span><span className="typing-dot" style={{ animationDelay: '0.4s' }}>.</span>
                                    </span>
                                </div>
                            </div>
                        )}
                        <div ref={endOfMessagesRef} />
                    </div>

                    {/* Input Area */}
                    <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                type="text"
                                placeholder="Ask a question..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                style={{ flex: 1, padding: '0.875rem 1rem', borderRadius: '8px', background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', color: 'white', outline: 'none' }}
                            />
                            <button onClick={handleSend} disabled={isTyping || !input.trim()} className="btn-primary" style={{ padding: '0 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Send size={18} /> Send
                            </button>
                        </div>
                        <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-secondary)', textAlign: 'center' }}>AI Tutor generates responses based exclusively on your uploaded materials.</p>
                    </div>
                </div>
            </div>
            <style>{`
        .typing-dot {
            animation: bounce 1.4s infinite ease-in-out both;
            display: inline-block;
        }
        @keyframes bounce {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1); }
        }
      `}</style>
        </div>
    );
};

export default AITutor;
