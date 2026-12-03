import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MessageSquare, Send, ArrowLeft } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../context/SocketContext';
import { MessageBubble } from '../components/chat/MessageBubble';
import { Spinner, Button } from '../components/common';
import './Chat.css';

export const Chat = () => {
  const { id: conversationId } = useParams();
  const navigate = useNavigate();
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
      conv?.participants?.find(
        (p) => (p._id || p).toString() !== currentUser?._id?.toString()
      ) || { name: 'User' }
    );
  };

  return (
    <div className="chat-page">
      {/* Sidebar: Conversation List */}
      <div
        className={`chat-page__sidebar ${
          conversationId ? 'chat-page__sidebar--hidden-mobile' : ''
        }`}
      >
        <div className="chat-page__sidebar-header">
          <h2 className="chat-page__sidebar-title">Messages</h2>
          <div className="chat-page__status-indicator" title={isConnected ? 'Connected' : 'Disconnected'}>
            <span
              className={`chat-page__status-dot ${
                isConnected ? 'chat-page__status-dot--online' : 'chat-page__status-dot--offline'
              }`}
            />
            <span className="chat-page__status-text">
              {isConnected ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>

        <div className="chat-page__conv-list">
          {loadingList ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
              <Spinner size={24} />
            </div>
          ) : conversations.length === 0 ? (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--color-gray-500)', fontSize: '0.875rem' }}>
              <MessageSquare style={{ width: '2rem', height: '2rem', color: 'var(--color-gray-300)', margin: '0 auto 0.5rem auto' }} />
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
                  className={`chat-page__conv-item ${
                    isSelected ? 'chat-page__conv-item--selected' : ''
                  }`}
                >
                  <div className="chat-page__avatar">
                    {peer.avatar ? (
                      <img
                        src={peer.avatar}
                        alt={peer.name || 'User'}
                        className="chat-page__avatar-img"
                      />
                    ) : (
                      peer.name?.charAt(0).toUpperCase() || 'U'
                    )}
                  </div>
                  <div className="chat-page__conv-info">
                    <span className="chat-page__peer-name">
                      {peer.name}
                    </span>
                    <div className="chat-page__last-message">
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
        className={`chat-page__main ${
          !conversationId ? 'chat-page__main--hidden-mobile' : ''
        }`}
      >
        {conversationId && selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="chat-page__header">
              <div className="chat-page__header-peer">
                {/* Mobile back button */}
                <button
                  type="button"
                  onClick={() => navigate('/chat')}
                  className="chat-page__back-btn"
                  aria-label="Back to messages list"
                >
                  <ArrowLeft style={{ width: '1.25rem', height: '1.25rem' }} />
                </button>

                <div className="chat-page__avatar chat-page__avatar--partner">
                  {getPeer(selectedConversation).avatar ? (
                    <img
                      src={getPeer(selectedConversation).avatar}
                      alt={getPeer(selectedConversation).name || 'User'}
                      className="chat-page__avatar-img"
                    />
                  ) : (
                    getPeer(selectedConversation).name?.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <h3 className="chat-page__header-title">
                    {getPeer(selectedConversation).name}
                  </h3>
                  <span className="chat-page__header-status">
                    ● Skill Swap Partner
                  </span>
                </div>
              </div>

              <Link
                to={`/profile/${getPeer(selectedConversation)._id}`}
                style={{ fontSize: '0.875rem', color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 500 }}
              >
                View Profile →
              </Link>
            </div>

            {/* Messages Body */}
            <div className="chat-page__messages-body">
              {loadingMessages ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                  <Spinner size={32} />
                </div>
              ) : messages.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-gray-400)' }}>
                  <MessageSquare style={{ width: '2.5rem', height: '2.5rem', marginBottom: '0.5rem', color: 'var(--color-gray-300)' }} />
                  <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--color-gray-500)' }}>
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
              className="chat-page__input-bar"
            >
              <input
                type="text"
                placeholder="Type your message..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                maxLength={2000}
                className="chat-page__text-input"
              />
              <Button
                variant="primary"
                type="submit"
                disabled={!inputText.trim()}
                style={{ borderRadius: 'var(--radius-full)', padding: '0.625rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, minWidth: '44px', minHeight: '44px' }}
              >
                <Send style={{ width: '1rem', height: '1rem' }} />
                <span style={{ marginLeft: '0.375rem' }}>Send</span>
              </Button>
            </form>
          </>
        ) : (
          <div className="chat-page__empty-view">
            <MessageSquare style={{ width: '3rem', height: '3rem', color: 'var(--color-gray-300)', marginBottom: '0.75rem' }} />
            <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.125rem', color: 'var(--color-gray-800)', fontWeight: 600 }}>
              Select a Conversation
            </h3>
            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--color-gray-500)', maxWidth: '24rem' }}>
              Choose a partner from the sidebar to start exchanging messages.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
