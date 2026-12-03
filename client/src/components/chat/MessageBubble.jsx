import React from 'react';
import './MessageBubble.css';

export const MessageBubble = ({ message, isOwn }) => {
  const formattedTime = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`message-bubble ${isOwn ? 'message-bubble--own' : 'message-bubble--partner'}`}>
      <div className="message-bubble__row">
        {!isOwn && (
          <div className="message-bubble__avatar">
            {message.sender?.name?.charAt(0).toUpperCase() || '?'}
          </div>
        )}

        <div
          className={`message-bubble__content ${
            isOwn ? 'message-bubble__content--own' : 'message-bubble__content--partner'
          }`}
        >
          {message.content}
        </div>
      </div>

      <span className="message-bubble__time">
        {formattedTime}
      </span>
    </div>
  );
};
