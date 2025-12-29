import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { FaCommentDots, FaPaperPlane, FaTimes, FaRobot, FaHeadset } from 'react-icons/fa';
import '../styles/ChatWidget.css';

const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('bot'); // 'bot' | 'support'

    const [botMessages, setBotMessages] = useState([
        { text: "Hello! How can I help you today?", sender: "bot" }
    ]);
    const [supportMessages, setSupportMessages] = useState([
        { text: "Welcome to customer support. How can we help?", sender: "system" }
    ]);

    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [socket, setSocket] = useState(null);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (isOpen && !socket) {
            const newSocket = io('http://localhost:3000', {
                transports: ['websocket'],
                withCredentials: true,
                reconnection: true,
                reconnectionAttempts: 5,
                reconnectionDelay: 1000,
            });

            setSocket(newSocket);
        }
    }, [isOpen, socket]);

    useEffect(() => {
        return () => {
            if (socket) {
                socket.disconnect();
            }
        };
    }, [socket]);

    useEffect(() => {
        if (!socket) return;

        socket.on("receive_message", (data) => {
            setIsTyping(false);
            const sender = data.sender || 'bot';
            const newMessage = { text: data.message, sender };

            if (sender === 'admin') {
                setSupportMessages(prev => [...prev, newMessage]);
            } else if (sender === 'bot') {
                setBotMessages(prev => [...prev, newMessage]);
            } else if (sender === 'system') {
                // System messages usually relate to support status
                setSupportMessages(prev => [...prev, newMessage]);
            }
        });

        return () => {
            socket.off("receive_message");
        };
    }, [socket, activeTab]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [botMessages, supportMessages, isTyping, activeTab]);

    const handleTabChange = (tab) => {
        if (tab === activeTab) return;
        setActiveTab(tab);

        if (socket) {
            if (tab === 'support') {
                socket.emit("request_support");
            } else {
                socket.emit("end_support");
            }
        }
    };

    const sendMessage = (e) => {
        e.preventDefault();
        if (input.trim() === "" || !socket) return;

        const newMessage = { text: input, sender: "user" };

        if (activeTab === 'bot') {
            setBotMessages(prev => [...prev, newMessage]);
            setIsTyping(true); // Bot thinking
        } else {
            setSupportMessages(prev => [...prev, newMessage]);
        }

        socket.emit("chat_message", input);
        setInput("");
    };

    const currentMessages = activeTab === 'bot' ? botMessages : supportMessages;

    return (
        <div className="chat-widget-container">
            {!isOpen && (
                <button
                    className="chat-toggle-btn"
                    onClick={() => setIsOpen(true)}
                    aria-label="Open chat"
                >
                    <FaCommentDots size={28} />
                </button>
            )}

            {isOpen && (
                <div className="chat-window">
                    <div className="chat-header">
                        <span className="chat-title">
                            {activeTab === 'bot' ? 'AI Assistant' : 'Customer Support'}
                        </span>
                        <FaTimes className="close-btn" size={20} onClick={() => setIsOpen(false)} />
                    </div>

                    <div className="chat-tabs">
                        <button
                            className={`chat-tab ${activeTab === 'bot' ? 'active' : ''}`}
                            onClick={() => handleTabChange('bot')}
                        >
                            <FaRobot size={16} /> AI Bot
                        </button>
                        <button
                            className={`chat-tab ${activeTab === 'support' ? 'active' : ''}`}
                            onClick={() => handleTabChange('support')}
                        >
                            <FaHeadset size={16} /> Support
                        </button>
                    </div>

                    <div className="chat-body">
                        {currentMessages.map((msg, index) => (
                            <div
                                key={index}
                                className={`message-wrapper ${msg.sender}`}
                            >
                                <div className="message-bubble">
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {activeTab === 'bot' && isTyping && (
                            <div className="message-wrapper bot">
                                <div className="message-bubble" style={{ fontStyle: 'italic', color: '#888' }}>
                                    Typing...
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="chat-footer">
                        <form onSubmit={sendMessage} className="chat-input-group">
                            <input
                                type="text"
                                className="chat-input"
                                placeholder={activeTab === 'bot' ? "Ask AI something..." : "Type a message to support..."}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                            />
                            <button type="submit" className="send-btn" disabled={!input.trim()}>
                                <FaPaperPlane size={18} />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatWidget;
