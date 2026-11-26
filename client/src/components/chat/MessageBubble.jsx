import React from 'react';

export const MessageBubble = ({ message, isOwn }) => {
  const formattedTime = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isOwn ? 'flex-end' : 'flex-start',
        marginBottom: '12px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '8px',
          maxWidth: '75%',
          flexDirection: isOwn ? 'row-reverse' : 'row',
        }}
      >
        {!isOwn && (
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: '#3b82f6',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {message.sender?.name?.charAt(0).toUpperCase() || '?'}
          </div>
        )}

        <div
          style={{
            backgroundColor: isOwn ? '#2563eb' : '#ffffff',
            color: isOwn ? '#ffffff' : '#1f2937',
            padding: '10px 14px',
            borderRadius: isOwn ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
            border: isOwn ? 'none' : '1px solid #e5e7eb',
            wordBreak: 'break-word',
            fontSize: '0.95rem',
            lineHeight: 1.45,
          }}
        >
          {message.content}
        </div>
      </div>

      <span
        style={{
          fontSize: '0.7rem',
          color: '#9ca3af',
          marginTop: '3px',
          paddingRight: isOwn ? '4px' : '0',
          paddingLeft: !isOwn ? '36px' : '0',
        }}
      >
        {formattedTime}
      </span>
    </div>
  );
};
