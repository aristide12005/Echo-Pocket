import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Message as MessageType, Pocket } from '../lib/supabase';
import { Send, ArrowLeft, Paperclip } from 'lucide-react';

interface Conversation {
  id: string;
  pocket_id: string;
  business_id: string;
  creator_id: string;
  last_message_at: string;
  pocket?: Pocket;
}

export default function Messages() {
  const { pocketId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load conversations
  useEffect(() => {
    if (profile) {
      loadConversations();
    }
  }, [profile]);

  // Subscribe to real-time messages
  useEffect(() => {
    if (!selectedConversation) return;

    loadMessages(selectedConversation.id);

    // Set up real-time subscription
    const channel = supabase
      .channel(`messages:${selectedConversation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${selectedConversation.id}`
        },
        (payload) => {
          setMessages((current) => [...current, payload.new as MessageType]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedConversation]);

  // Handle pocket-specific conversation
  useEffect(() => {
    if (pocketId && conversations.length > 0) {
      const conv = conversations.find(c => c.pocket_id === pocketId);
      if (conv) {
        setSelectedConversation(conv);
      }
    }
  }, [pocketId, conversations]);

  const loadConversations = async () => {
    if (!profile) return;

    try {
      let query = supabase
        .from('conversations')
        .select(`
          *,
          pocket:pockets(*)
        `)
        .or(`business_id.eq.${profile.id},creator_id.eq.${profile.id}`)
        .order('last_message_at', { ascending: false });

      const { data } = await query;
      setConversations(data || []);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      setMessages(data || []);
      
      // Mark messages as read
      await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('conversation_id', conversationId)
        .eq('receiver_id', profile?.id);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleSend = async () => {
    if (!newMessage.trim() || !profile || !selectedConversation) return;

    try {
      const otherUserId = selectedConversation.business_id === profile.id 
        ? selectedConversation.creator_id 
        : selectedConversation.business_id;

      const { error } = await supabase.from('messages').insert({
        conversation_id: selectedConversation.id,
        pocket_id: selectedConversation.pocket_id,
        sender_id: profile.id,
        receiver_id: otherUserId,
        content: newMessage,
        message_type: 'text',
        is_read: false
      });

      if (error) throw error;

      // Update conversation last_message_at
      await supabase
        .from('conversations')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', selectedConversation.id);

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="text-center py-12 text-neutral-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="mb-6">
        <h1 className="text-4xl font-semibold">Messages</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Conversations List */}
        <div className="md:col-span-1 border border-neutral-200 dark:border-neutral-700 rounded-natural p-4 h-[600px] overflow-y-auto">
          <h2 className="font-semibold mb-4">Conversations</h2>
          {conversations.length === 0 ? (
            <div className="text-center text-neutral-500 text-sm py-8">
              No conversations yet
            </div>
          ) : (
            <div className="space-y-2">
              {conversations.map((conv) => {
                const pocket = Array.isArray(conv.pocket) ? conv.pocket[0] : conv.pocket;
                return (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv)}
                    className={`w-full text-left p-3 rounded-natural border transition-colors ${
                      selectedConversation?.id === conv.id
                        ? 'border-accent-500 dark:border-accent-300 bg-neutral-50 dark:bg-neutral-900'
                        : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-400 dark:hover:border-neutral-600'
                    }`}
                  >
                    <div className="font-medium text-sm mb-1 truncate">
                      {pocket?.title || 'Untitled Pocket'}
                    </div>
                    <div className="text-xs text-neutral-500">
                      {new Date(conv.last_message_at).toLocaleDateString()}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Messages Area */}
        <div className="md:col-span-2 border border-neutral-200 dark:border-neutral-700 rounded-natural">
          {selectedConversation ? (
            <div className="h-[600px] flex flex-col">
              {/* Header */}
              <div className="p-4 border-b border-neutral-200 dark:border-neutral-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">
                      {Array.isArray(selectedConversation.pocket) 
                        ? selectedConversation.pocket[0]?.title 
                        : selectedConversation.pocket?.title || 'Conversation'}
                    </h3>
                    <div className="text-sm text-neutral-500">
                      {profile?.user_type === 'business' ? 'Creator' : 'Business'} Chat
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/pocket/${selectedConversation.pocket_id}`)}
                    className="text-sm text-accent-500 dark:text-accent-300 hover:underline"
                  >
                    View Pocket
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 p-6 overflow-y-auto">
                {messages.length === 0 ? (
                  <div className="text-center text-neutral-500 py-8">
                    No messages yet. Start the conversation!
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`max-w-[70%] ${
                          message.sender_id === profile?.id ? 'ml-auto' : 'mr-auto'
                        }`}
                      >
                        <div
                          className={`p-4 rounded-md border ${
                            message.sender_id === profile?.id
                              ? 'bg-neutral-50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-700'
                              : 'border-neutral-200 dark:border-neutral-700'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{message.content}</p>
                          {message.attachment_url && (
                            <div className="mt-2">
                              <a
                                href={message.attachment_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-accent-500 dark:text-accent-300 hover:underline flex items-center"
                              >
                                <Paperclip className="w-4 h-4 mr-1" />
                                Attachment
                              </a>
                            </div>
                          )}
                          <div className="text-xs text-neutral-400 mt-2">
                            {new Date(message.created_at).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="p-4 border-t border-neutral-200 dark:border-neutral-700">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    placeholder="Type a message..."
                    className="flex-1 bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
                  />
                  <button
                    onClick={handleSend}
                    disabled={!newMessage.trim()}
                    className="px-6 py-2 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    <Send className="w-5 h-5 stroke-[1.5px]" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-[600px] flex items-center justify-center text-neutral-500">
              Select a conversation to start messaging
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
