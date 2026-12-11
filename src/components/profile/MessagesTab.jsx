import { getImageUrl } from '@/components/profile/helpers';

// Côté backend, une discussion relie l'utilisateur à un administrateur
// (support) : elle porte un titre et `other_participant`, pas d'annonce.
const otherName = (discussion) =>
  discussion?.other_participant?.is_staff || discussion?.other_participant?.is_superuser
    ? 'Support E-Sugu'
    : discussion?.other_participant?.username || 'Support E-Sugu';
const discussionTitle = (discussion) => discussion?.title || 'Discussion';
const senderId = (message) => message.sender?.id ?? message.sender;

export default function MessagesTab({ discussions, fetchMessages, isLoadingDiscussions, isLoadingMessages, messages, messagesEndRef, newMessage, selectedDiscussion, sendMessage, setNewMessage, setSelectedDiscussion, user }) {
  return (
    <div className="p-6">
      <h3 className="text-xl font-bold mb-6">Mes Messages</h3>
      
      {isLoadingDiscussions ? (
        <div className="text-center py-8">
          <i className="fas fa-spinner fa-spin text-4xl text-purple-600 mb-4"></i>
          <p className="text-gray-500">Chargement des discussions...</p>
        </div>
      ) : selectedDiscussion ? (
        <div>
          {/* Header de la discussion */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <button 
                onClick={() => setSelectedDiscussion(null)}
                className="mr-4 text-purple-600 hover:text-purple-800"
              >
                <i className="fas fa-arrow-left"></i>
              </button>
              <div>
                <h4 className="font-bold">{discussionTitle(selectedDiscussion)}</h4>
                <p className="text-gray-600 text-sm">
                  Discussion avec {otherName(selectedDiscussion)}
                </p>
              </div>
            </div>
          </div>
          
          {/* Messages */}
          <div className="border rounded-lg p-4 mb-4 h-96 overflow-y-auto">
            {isLoadingMessages ? (
              <div className="text-center py-8">
                <i className="fas fa-spinner fa-spin text-purple-600"></i>
              </div>
            ) : messages.length > 0 ? (
              messages.map((message) => {
                const isOwn = senderId(message) === user?.id;
                return (
                  <div 
                    key={message.id} 
                    className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}
                  >
                    <div className="flex items-end space-x-2 max-w-xs lg:max-w-md">
                      {!isOwn && (
                        <div className="h-6 w-6 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                          <img 
                            src={getImageUrl(selectedDiscussion.other_participant?.avatar, 'avatar')}
                            alt="Avatar"
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.target.src = 'https://i.pravatar.cc/150?img=5';
                            }}
                          />
                        </div>
                      )}
                      
                      <div className={`rounded-2xl px-4 py-2 ${
                        isOwn 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <p className="text-sm">{message.content}</p>
                        <p className={`text-xs mt-1 ${
                          isOwn ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {new Date(message.created_at).toLocaleTimeString('fr-FR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
    
                      {isOwn && (
                        <div className="h-6 w-6 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                          <i className="fas fa-user text-gray-600 text-xs"></i>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center text-gray-500 py-8">
                Aucun message dans cette conversation
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
    
          {/* Input pour envoyer un message */}
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Tapez votre message..."
              className="flex-1 rounded-full bg-gray-100 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  sendMessage();
                }
              }}
            />
            <button
              onClick={sendMessage}
              disabled={!newMessage.trim() || !selectedDiscussion}
              className="rounded-full bg-gradient-to-r from-purple-600 to-indigo-700 p-2 text-white hover:opacity-90 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i className="fas fa-paper-plane"></i>
            </button>
          </div>
        </div>
      ) : (
        <div>
          {discussions.length > 0 ? (
            <div className="space-y-4">
              {discussions.map((discussion) => (
                <div 
                  key={discussion.id} 
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => fetchMessages(discussion.id)}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-medium">{discussionTitle(discussion)}</h4>
                      <p className="text-gray-600 text-sm">
                        Avec {otherName(discussion)}
                      </p>
                      {discussion.messages && discussion.messages.length > 0 && (
                        <p className="text-gray-500 text-sm mt-2 truncate">
                          {discussion.messages[discussion.messages.length - 1].content}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {new Date(discussion.created_at).toLocaleDateString()}
                      </p>
                      {discussion.unread_count > 0 && (
                        <span className="inline-block mt-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                          {discussion.unread_count}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <i className="fas fa-comments text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-500">Vous n'avez aucune conversation</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
