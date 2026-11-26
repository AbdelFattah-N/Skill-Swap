import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../context/SocketContext';
import { MessageBubble } from '../components/chat/MessageBubble';
import { Spinner, Button } from '../components/common';

export const Chat = () => {
  const { id: conversationId } = useParams();
  const { user: currentUser } = useAuth();
  const { socket, isConnected } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 1. Fetch conversations list
  useEffect(() => {
    const fetchConversations = async () => {
      setLoadingList(true);
      try {
        const res = await axiosInstance.get('/conversations');
        if (res.data?.success) {
          setConversations(res.data.data.conversations);
        }
      } catch (err) {
        console.error('Failed to fetch conversations:', err);
      } finally {
        setLoadingList(false);
      }
    };

    fetchConversations();
  }, []);

  // 2. Load selected conversation & messages
  useEffect(() => {
    if (!conversationId) {
      setSelectedConversation(null);
      setMessages([]);
      return;
    }

    const loadConversationData = async () => {
      setLoadingMessages(true);
      try {
        const [convRes, msgRes] = await Promise.all([
          axiosInstance.get(`/conversations/${conversationId}`),
          axiosInstance.get(`/messages/${conversationId}`),
        ]);

        if (convRes.data?.success) {
          setSelectedConversation(convRes.data.data.conversation);
        }

        if (msgRes.data?.success) {
          setMessages(msgRes.data.data.messages);
          setTimeout(scrollToBottom, 100);
        }
      } catch (err) {
        console.error('Failed to load conversation details:', err);
      } finally {
        setLoadingMessages(false);
      }
    };

    loadConversationData();
  }, [conversationId]);

  // 3. Socket.io room join & message listener
  useEffect(() => {
    if (!socket || !conversationId) return;

    // Join room
    socket.emit('join_room', { conversationId });

    // Listen for new messages broadcast by server
    const handleReceiveMessage = ({ message }) => {
      if (message.conversation === conversationId) {
        setMessages((prev) => [...prev, message]);
        setTimeout(scrollToBottom, 50);

        // Update lastMessage preview in conversations sidebar list
        setConversations((prev) =>
          prev.map((c) =>
            c._id === conversationId
              ? { ...c, lastMessage: message, lastActivity: new Date() }
              : c
          )
        );
      }
    };

    socket.on('receive_message', handleReceiveMessage);

    return () => {
      socket.emit('leave_room', { conversationId });
      socket.off('receive_message', handleReceiveMessage);
    };
  }, [socket, conversationId]);

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !conversationId) return;

    const messageContent = inputText.trim();
    setInputText('');

    if (socket && isConnected) {
      // Primary real-time path
      socket.emit('send_message', {
        conversationId,
        content: messageContent,
      });
    } else {
      // REST fallback path
      try {
        const res = await axiosInstance.post(`/messages/${conversationId}`, {
          content: messageContent,
        });
        if (res.data?.success) {
          setMessages((prev) => [...prev, res.data.data.message]);
          setTimeout(scrollToBottom, 50);
        }
      } catch (err) {
        console.error('Failed to send message via REST:', err);
      }
    }
  };

  // Helper to extract the other peer in a conversation
  const getPeer = (conv) => {
    return (
      conv.participants?.find(
        (p) => (p._id || p).toString() !== currentUser?._id?.toString()
      ) || { name: 'User' }
    );
  };

  return (
    <div
      style={{
        maxWidth: '1180px',
        margin: '24px auto',
        padding: '0 20px',
        height: 'calc(100vh - 112px)',
        display: 'flex',
        gap: '20px',
      }}
    >
      {/* Sidebar: Conversation List */}
      <div
        style={{
          width: '320px',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid #e5e7eb',
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #f3f4f6',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0, color: '#111827' }}>
            Messages
          </h2>
          <span
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              backgroundColor: isConnected ? '#22c55e' : '#ef4444',
              display: 'inline-block',
            }}
            title={isConnected ? 'Live WebSocket Connected' : 'Disconnected'}
          />
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loadingList ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '30px' }}>
              <Spinner size={24} />
            </div>
          ) : conversations.length === 0 ? (
            <div style={{ padding: '30px 20px', textAlign: 'center', color: '#6b7280', fontSize: '0.9rem' }}>
              No active conversations yet. Accept an exchange request to start chatting!
            </div>
          ) : (
            conversations.map((conv) => {
              const peer = getPeer(conv);
              const isSelected = conv._id === conversationId;

              return (
                <Link
                  key={conv._id}
                  to={`/chat/${conv._id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '14px 18px',
                    borderBottom: '1px solid #f9fafb',
                    backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                    borderLeft: isSelected ? '4px solid #2563eb' : '4px solid transparent',
                    textDecoration: 'none',
                    transition: 'background 0.15s ease',
                  }}
                >
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      backgroundColor: '#2563eb',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {peer.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontWeight: 600, color: '#111827', fontSize: '0.95rem' }}>
                        {peer.name}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '0.8rem',
                        color: '#6b7280',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        marginTop: '2px',
                      }}
                    >
                      {conv.lastMessage?.content || 'No messages yet'}
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>

      {/* Main Area: Chat Window */}
      <div
        style={{
          flex: 1,
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid #e5e7eb',
          overflow: 'hidden',
        }}
      >
        {conversationId && selectedConversation ? (
          <>
            {/* Chat Header */}
            <div
              style={{
                padding: '14px 24px',
                borderBottom: '1px solid #f3f4f6',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: '#ffffff',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    backgroundColor: '#10b981',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                  }}
                >
                  {getPeer(selectedConversation).name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#111827' }}>
                    {getPeer(selectedConversation).name}
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 500 }}>
                    ● Skill Swap Partner
                  </span>
                </div>
              </div>

              <Link
                to={`/profile/${getPeer(selectedConversation)._id}`}
                style={{ fontSize: '0.85rem', color: '#2563eb', textDecoration: 'none', fontWeight: 500 }}
              >
                View Profile →
              </Link>
            </div>

            {/* Messages Body */}
            <div
              style={{
                flex: 1,
                padding: '20px 24px',
                overflowY: 'auto',
                backgroundColor: '#f8fafc',
              }}
            >
              {loadingMessages ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                  <Spinner size={32} />
                </div>
              ) : messages.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#9ca3af' }}>
                  <span style={{ fontSize: '2.5rem', marginBottom: '8px' }}>💬</span>
                  <p style={{ margin: 0, fontSize: '0.95rem' }}>
                    Send a message to introduce yourself and plan your first session!
                  </p>
                </div>
              ) : (
                messages.map((msg) => (
                  <MessageBubble
                    key={msg._id}
                    message={msg}
                    isOwn={(msg.sender?._id || msg.sender).toString() === currentUser?._id?.toString()}
                  />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSendMessage}
              style={{
                padding: '14px 20px',
                backgroundColor: '#ffffff',
                borderTop: '1px solid #e5e7eb',
                display: 'flex',
                gap: '12px',
                alignItems: 'center',
              }}
            >
              <input
                type="text"
                placeholder="Type your message..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                maxLength={2000}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  borderRadius: '24px',
                  border: '1px solid #d1d5db',
                  outline: 'none',
                  fontSize: '0.95rem',
                }}
              />
              <Button
                variant="primary"
                type="submit"
                disabled={!inputText.trim()}
                style={{ borderRadius: '24px', padding: '10px 20px' }}
              >
                Send
              </Button>
            </form>
          </>
        ) : (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6b7280',
              padding: '20px',
            }}
          >
            <span style={{ fontSize: '3rem', marginBottom: '12px' }}>✉️</span>
            <h3 style={{ margin: '0 0 6px 0', fontSize: '1.2rem', color: '#374151', fontWeight: 600 }}>
              Select a Conversation
            </h3>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              Choose a partner from the sidebar to start exchanging messages.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
