import { AppLayout } from "@/components/layout/AppLayout";
import { useListChatMessages, useClearChat, getListChatMessagesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, Trash2, Bot, User, AlertCircle } from "lucide-react";
import { useUser } from "@clerk/react";

export default function Chat() {
  const { data: messages, isLoading } = useListChatMessages();
  const clearChat = useClearChat();
  const queryClient = useQueryClient();
  const { user } = useUser();
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingText]);

  const handleClear = () => {
    clearChat.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListChatMessagesQueryKey() });
      }
    });
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userMessage = input.trim();
    setInput("");
    setIsStreaming(true);
    setStreamingText("");

    const tempId = Date.now();
    const tempUserMessage = {
      id: tempId,
      role: "user",
      content: userMessage,
      createdAt: new Date().toISOString(),
      userId: 0,
    };

    queryClient.setQueryData(getListChatMessagesQueryKey(), (old: any) => {
      return [...(old || []), tempUserMessage];
    });

    let accumulatedResponse = "";

    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/chat/send`.replace(/\/+/g, "/"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content: userMessage }),
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                accumulatedResponse += data.content;
                setStreamingText(accumulatedResponse);
              }
              if (data.error) {
                // Show the error as an assistant message so the user knows what happened
                const errMsg = data.error.includes("billing") || data.error.includes("quota") || data.error.includes("insufficient")
                  ? "⚠️ The AI couldn't respond — your OpenAI account has no credits. Please add billing at platform.openai.com/settings/billing."
                  : `⚠️ AI error: ${data.error}`;
                queryClient.setQueryData(getListChatMessagesQueryKey(), (old: any) => {
                  return [...(old || []), {
                    id: tempId + 1,
                    role: "assistant",
                    content: errMsg,
                    createdAt: new Date().toISOString(),
                    userId: 0,
                  }];
                });
              }
              if (data.done) {
                // Optimistically show the complete assistant reply immediately,
                // then invalidate so the server's persisted version replaces it.
                const tempAssistant = {
                  id: tempId + 1,
                  role: "assistant",
                  content: accumulatedResponse,
                  createdAt: new Date().toISOString(),
                  userId: 0,
                };
                queryClient.setQueryData(getListChatMessagesQueryKey(), (old: any) => {
                  return [...(old || []), tempAssistant];
                });
                queryClient.invalidateQueries({ queryKey: getListChatMessagesQueryKey() });
              }
            } catch {
              // ignore malformed SSE lines
            }
          }
        }
      }
    } catch (err) {
      console.error("Chat error", err);
    } finally {
      setIsStreaming(false);
      setStreamingText("");
    }
  };

  const starterPrompts = [
    "How do I set up the VPN?",
    "What are the core working hours?",
    "Where can I find the employee handbook?",
    "How do I request software licenses?"
  ];

  const handlePromptClick = (prompt: string) => {
    setInput(prompt);
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100dvh-3.5rem)] md:h-[100dvh] max-w-4xl mx-auto p-4 md:p-6">
        <header className="flex items-center justify-between mb-4 pb-4 border-b border-border shrink-0">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Bot className="h-6 w-6 text-primary" />
              Onboard Assistant
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Ask anything about your onboarding, IT setup, or HR policies.</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleClear} 
            disabled={isLoading || isStreaming || !messages?.length}
            className="text-muted-foreground hover:text-destructive hover:border-destructive"
            data-testid="button-clear-chat"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear
          </Button>
        </header>

        <Card className="flex-1 flex flex-col overflow-hidden border-border bg-card shadow-sm mb-4">
          <div 
            className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
            ref={scrollRef}
          >
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-16 w-3/4" />
                <Skeleton className="h-16 w-3/4 ml-auto" />
                <Skeleton className="h-24 w-3/4" />
              </div>
            ) : messages?.length === 0 && !isStreaming ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6">
                <div className="h-16 w-16 bg-secondary rounded-full flex items-center justify-center mb-2">
                  <Bot className="h-8 w-8 text-primary" />
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="font-semibold text-lg">How can I help you today?</h3>
                  <p className="text-muted-foreground text-sm">
                    I'm your virtual colleague. I can help you find documentation, understand policies, or guide you through IT setups.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg mt-8">
                  {starterPrompts.map((prompt, i) => (
                    <Button 
                      key={i} 
                      variant="outline" 
                      className="justify-start h-auto py-3 px-4 text-left whitespace-normal bg-background hover:bg-secondary/50"
                      onClick={() => handlePromptClick(prompt)}
                      data-testid={`button-prompt-${i}`}
                    >
                      {prompt}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages?.map((msg, i) => (
                  <div 
                    key={msg.id || i} 
                    className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                  >
                    <div className="shrink-0 mt-1">
                      {msg.role === 'user' ? (
                        <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center border border-border">
                          <User className="h-4 w-4 text-secondary-foreground" />
                        </div>
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                          <Bot className="h-4 w-4 text-primary" />
                        </div>
                      )}
                    </div>
                    <div 
                      className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                        msg.role === 'user' 
                          ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                          : 'bg-secondary text-secondary-foreground rounded-tl-sm'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                
                {isStreaming && (
                  <div className="flex gap-3 max-w-[85%]">
                    <div className="shrink-0 mt-1">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Bot className="h-4 w-4 text-primary" />
                      </div>
                    </div>
                    <div className="px-4 py-3 rounded-2xl text-sm leading-relaxed bg-secondary text-secondary-foreground rounded-tl-sm">
                      {streamingText || <span className="animate-pulse">Thinking...</span>}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          
          <div className="p-4 bg-background border-t border-border shrink-0">
            <form onSubmit={handleSend} className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about onboarding, IT, HR..."
                className="flex-1 bg-secondary/30 border-border focus-visible:ring-primary shadow-inner"
                disabled={isStreaming}
                data-testid="input-chat"
              />
              <Button 
                type="submit" 
                disabled={!input.trim() || isStreaming}
                className="shrink-0 px-8 shadow-sm"
                data-testid="button-send-chat"
              >
                <Send className="h-4 w-4 mr-2" />
                Send
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
