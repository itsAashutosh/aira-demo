'use client';

import React, { useMemo, useCallback, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  useAnimation,
  type PanInfo,
} from 'framer-motion';
import { Inbox } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { SendMessageCard, type Attachment } from './send-message-card';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SPRING_CONFIG } from '@/lib/constants';
import { useToast } from '@/components/ui/toast';
import { useDemo } from '@/context/demo-context';

// Swipe configuration
const SWIPE_THRESHOLD = 150;
const SWIPE_VELOCITY_THRESHOLD = 500;

// Card data types matching mobile app
export interface BaseCardData {
  id: string;
  type: 'message' | 'approve' | 'file' | 'image';
  title: string;
  subtitle?: string;
  category: string;
  timestamp: string;
  priority?: 'high' | 'medium' | 'low';
}

export interface MessageCardData extends BaseCardData {
  type: 'message';
  recipient: string;
  platform: 'whatsapp' | 'sms';
}

export type CardData = MessageCardData | BaseCardData;

interface CardStackProps {
  cards: CardData[];
  onSendMessage?: (
    id: string,
    message: string,
    attachments: Attachment[],
  ) => void;
  onDismiss?: (id: string, direction: number) => void;
  className?: string;
  isFiltered?: boolean;
  activeCategory?: string;
  otherCategoryTasks?: { id: string; label: string; count: number }[];
  onCategoryPress?: (categoryId: string) => void;
}

// Priority colors
const priorityColors = {
  high: 'bg-destructive',
  medium: 'bg-primary',
  low: 'bg-emerald-500',
};

// Empty state component
function EmptyState({
  isFiltered = false,
  activeCategory,
  otherCategoryTasks = [],
  onCategoryPress,
  onCreateRule,
  lastCreatedRuleTitle,
  setLastCreatedRuleTitle,
}: {
  isFiltered?: boolean;
  activeCategory?: string;
  otherCategoryTasks?: { id: string; label: string; count: number }[];
  onCategoryPress?: (categoryId: string) => void;
  onCreateRule?: (ruleName: string) => void;
  lastCreatedRuleTitle?: string | null;
  setLastCreatedRuleTitle?: (title: string | null) => void;
}) {
  // FIX STATE RESET BY LIFTING STATE
  // State lifted to parent content to avoid reset on re-render
  // const [lastCreatedRuleTitle, setLastCreatedRuleTitle] = useState<string | null>(null);
  
  const totalOtherTasks = otherCategoryTasks.reduce(
    (sum, cat) => sum + cat.count,
    0,
  );

  // DEMO INTERACTION
  const ONBOARDING_SUGGESTIONS = [
    'Notify me if my name is mentioned',
    'Summarize this group every morning',
    'Alert me for important emails',
  ];

  const getEmptyMessage = () => {
    if (!isFiltered) {
      return {
        // DEMO INTERACTION
        title: 'Create your first automation',
        subtitle: 'AiRA works when you create rules. Try one of these:',
      };
    }

    if (totalOtherTasks > 0) {
      return {
        title: `${activeCategory} cleared!`,
        subtitle: `${totalOtherTasks} task${totalOtherTasks !== 1 ? 's' : ''} in other categories`,
      };
    }

    return {
      // DEMO INTERACTION
      title: 'Create your first automation',
      subtitle: 'AiRA works when you create rules. Try one of these:',
    };
  };

  const { title, subtitle } = getEmptyMessage();

  // DEBUG PREVIEW STATE
  console.log("LAST RULE:", lastCreatedRuleTitle);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center w-full max-w-md mx-auto px-6"
    >
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', damping: 18, stiffness: 150 }}
        className="mb-4 rounded-2xl bg-card p-6"
      >
        <Inbox className="h-12 w-12 text-muted-foreground" />
      </motion.div>
      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-lg font-semibold text-foreground"
      >
        {title}
      </motion.h3>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-1 text-sm text-muted-foreground mb-8"
      >
        {subtitle}
      </motion.p>

      {/* DEMO INTERACTION: Suggestion Buttons */}
      {!isFiltered && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="w-full flex flex-col gap-3"
        >
          {ONBOARDING_SUGGESTIONS.map((suggestion, index) => (
            <motion.button
              key={suggestion}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              onClick={() => {
                setLastCreatedRuleTitle?.(suggestion.title);
                onCreateRule?.(suggestion);
              }}

              className="w-full text-left px-4 py-3 rounded-xl bg-card border border-border hover:bg-accent/50 hover:border-accent-foreground/20 transition-all duration-200 text-sm font-medium text-foreground flex items-center justify-between group"
            >
              <span>{suggestion}</span>
              <span className="text-muted-foreground group-hover:text-primary transition-colors">
                →
              </span>
            </motion.button>
          ))}
        </motion.div>
      )}

      {/* // FINAL WORKING AI PREVIEW */}
      {lastCreatedRuleTitle && !isFiltered && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="w-full mt-6"
        >
           <div className="flex items-center gap-2 mb-2 px-1">
             <Sparkles className="h-4 w-4 text-indigo-500" />
             <span className="text-xs font-semibold text-indigo-500 tracking-wide uppercase">
               AiRA Preview
             </span>
           </div>
           
           {/* // EXPLAIN AI SIMULATION */}
           <p className="text-xs text-muted-foreground mb-4 px-1 leading-relaxed">
             This is a simulation of what AiRA will automatically do after you create the rule.
           </p>

           <div className="group relative rounded-xl bg-card border border-indigo-500/20 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-500">
             <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
             
             <div className="p-4 bg-muted/30 relative z-10">
                {/* Chat Preview */}
                {lastCreatedRuleTitle.includes('Notify me') && (
                  <div className="space-y-3">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[10px] font-medium text-muted-foreground ml-1">Rahul</span>
                      <div className="bg-background border border-border/60 px-3 py-2.5 rounded-2xl rounded-tl-sm text-sm shadow-sm max-w-[90%] w-fit">
                        hey <span className="text-indigo-500 font-medium">@Aashutosh</span> can you review this?
                      </div>
                    </div>
                    <div className="flex gap-2 items-center pl-1 animate-pulse">
                       <Sparkles className="h-3 w-3 text-indigo-500 shrink-0" />
                       <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                         You were mentioned in &quot;Family Group&quot;
                       </p>
                    </div>
                  </div>
                )}

                {/* Summary Preview */}
                {lastCreatedRuleTitle.includes('Summarize') && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-xs flex items-center gap-2 text-foreground mb-2">
                      <span className="text-base">☀️</span> Morning Intelligence
                    </h4>
                    <ul className="space-y-2 pl-1">
                      <li className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                        <span><strong className="text-foreground">23 new</strong> messages in College Group</span>
                      </li>
                      <li className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                        <span><strong className="text-foreground">2 meetings</strong> today</span>
                      </li>
                    </ul>
                  </div>
                )}

                {/* Email Preview */}
                {lastCreatedRuleTitle.includes('Alert me') && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between mb-1">
                       <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                         <Sparkles className="h-3 w-3 text-indigo-500" />
                         AiRA Alert
                       </span>
                       <span className="text-[9px] font-bold px-1.5 py-0.5 bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300 rounded tracking-wide">HIGH PRIORITY</span>
                    </div>
                    <div className="bg-background rounded-lg border border-border/60 p-3 shadow-sm">
                      <p className="text-[10px] text-muted-foreground mb-0.5 uppercase tracking-wider">Subject</p>
                      <p className="text-sm font-medium text-foreground">Offer Letter - Senior Engineer</p>
                    </div>
                  </div>
                )}
             </div>
             
             {/* Footer */}
             <div className="px-4 py-2.5 bg-indigo-500/5 border-t border-indigo-500/10 flex justify-between items-center relative z-10">
               <span className="text-[10px] font-medium text-indigo-600/70 dark:text-indigo-400/70">
                 Simulated based on your rule
               </span>
               <div className="flex gap-1">
                 <div className="h-1.5 w-1.5 rounded-full bg-indigo-500/40" />
                 <div className="h-1.5 w-1.5 rounded-full bg-indigo-500/60" />
                 <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
               </div>
             </div>
           </div>
        </motion.div>
      )}

      {/* Category chips for filtered empty state */}
      {isFiltered && totalOtherTasks > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-6 flex flex-col items-center"
        >
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-3">
            Jump to:
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {otherCategoryTasks.map(category => (
              <button
                key={category.id}
                onClick={() => onCategoryPress?.(category.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border hover:bg-accent/50 transition-colors"
              >
                <span className="text-sm font-medium text-foreground">
                  {category.label}
                </span>
                <span className="px-1.5 py-0.5 text-xs font-semibold rounded bg-primary text-primary-foreground">
                  {category.count}
                </span>
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

// Stacked card wrapper
interface StackedCardProps {
  index: number;
  isTopCard: boolean;
  totalCards: number;
  children: React.ReactNode;
  priority?: 'high' | 'medium' | 'low';
  onDismiss?: (direction: number) => void;
}

function StackedCard({
  index,
  isTopCard,
  totalCards: _totalCards,
  children,
  priority,
  onDismiss,
}: StackedCardProps) {
  const scale = isTopCard ? 1 : 1 - index * 0.03;
  const translateY = isTopCard ? 0 : index * 8;
  const opacity = isTopCard ? 1 : 1 - index * 0.15;
  const zIndex = 10 - index;

  // Animation controls for programmatic animation
  const controls = useAnimation();
  const [isDismissing, setIsDismissing] = useState(false);

  // Motion values for drag
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 0, 300], [-15, 0, 15]);
  const dragOpacity = useTransform(
    x,
    [-SWIPE_THRESHOLD, 0, SWIPE_THRESHOLD],
    [0.7, 1, 0.7],
  );

  const handleDragEnd = useCallback(
    async (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const shouldDismiss =
        Math.abs(info.offset.x) > SWIPE_THRESHOLD ||
        Math.abs(info.velocity.x) > SWIPE_VELOCITY_THRESHOLD;

      if (shouldDismiss && onDismiss) {
        const direction = info.offset.x > 0 ? 1 : -1;
        setIsDismissing(true);

        // Animate card off-screen
        await controls.start({
          x: direction * 500,
          opacity: 0,
          rotate: direction * 20,
          transition: { duration: 0.25, ease: 'easeOut' },
        });

        onDismiss(direction);
      } else {
        // Spring back to center
        controls.start({
          x: 0,
          transition: { type: 'spring', damping: 20, stiffness: 300 },
        });
      }
    },
    [onDismiss, controls],
  );

  return (
    <motion.div
      layout={!isDismissing}
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      animate={
        isDismissing
          ? controls
          : {
              opacity,
              y: translateY,
              scale,
            }
      }
      exit={{ opacity: 0, x: -300, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ ...SPRING_CONFIG, duration: 0.3 }}
      style={{
        zIndex,
        x: isTopCard ? x : 0,
        rotate: isTopCard ? rotate : 0,
        opacity: isTopCard ? dragOpacity : opacity,
      }}
      drag={isTopCard && !isDismissing ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={1}
      onDragEnd={isTopCard ? handleDragEnd : undefined}
      whileDrag={{ cursor: 'grabbing' }}
      className={cn(
        'absolute inset-0',
        !isTopCard && 'pointer-events-none',
        isTopCard && 'cursor-grab',
      )}
    >
      <Card className="relative h-full w-full overflow-hidden">
        {/* Priority indicator */}
        {priority && (
          <div
            className={cn(
              'absolute top-3 right-3 h-2 w-2 rounded-full',
              priorityColors[priority],
            )}
          />
        )}

        <CardContent className="h-full p-5 flex flex-col">
          {children}
        </CardContent>

        {/* Disabled overlay for non-top cards */}
        {!isTopCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.65 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 bg-card rounded-lg"
          />
        )}
      </Card>
    </motion.div>
  );
}

export function CardStack({
  cards,
  onSendMessage,
  onDismiss,
  className,
  isFiltered = false,
  activeCategory,
  otherCategoryTasks = [],
  onCategoryPress,
}: CardStackProps) {
  const { showToast } = useToast();



  // Lifted state for onboarding preview
  const [lastCreatedRuleTitle, setLastCreatedRuleTitle] = useState<string | null>(null);
  // DEMO INTERACTION: Local state for temporary rules
  const [localCards, setLocalCards] = useState<CardData[]>([]);

  // DEMO RESET BUTTON
  const handleResetDemo = useCallback(() => {
    setLocalCards([]);
    setLastCreatedRuleTitle(null);
    showToast('Demo reset to onboarding', 'info');
  }, [showToast]);

  // Merge props cards with local cards
  const allCards = useMemo(
    () => [...localCards, ...cards],
    [localCards, cards],
  );

  // Only show top 3 cards for visual stack
  const visibleCards = useMemo(() => allCards.slice(0, 3), [allCards]);

  // Handle swipe dismiss
  const handleSwipeDismiss = useCallback(
    (cardId: string, direction: number) => {
      // Check if it's a local card
      const isLocal = localCards.some(c => c.id === cardId);
      
      if (isLocal) {
        setLocalCards(prev => prev.filter(c => c.id !== cardId));
      } else {
        onDismiss?.(cardId, direction);
      }
    },
    [onDismiss, localCards],
  );

  // DEMO INTERACTION: Handle creating a temporary rule
  const handleCreateRule = useCallback((ruleName: string) => {
    const timestamp = Date.now();
    
    // 1. Create the Rule Card (User Action Confirmation)
    const newRule: BaseCardData = {
      id: `temp-rule-${timestamp}`,
      type: 'approve', 
      title: 'New Automation Created',
      subtitle: `Rule: "${ruleName}" is now active.`,
      category: 'System',
      timestamp: 'Just now',
      priority: 'medium',
    };

    // 2. Create the AI Simulation Preview Card (Mock Output)
    // We use the 'category' field to store the simulation type for rendering logic
    let simCategory = 'sim-generic';
    
    if (ruleName.includes('Notify me')) {
      simCategory = 'sim-mention';
    } else if (ruleName.includes('Summarize')) {
      simCategory = 'sim-summary';
    } else if (ruleName.includes('Alert me')) {
      simCategory = 'sim-email';
    }

    const previewCard: BaseCardData = {
      id: `sim-preview-${timestamp}`,
      type: 'approve', 
      title: 'AiRA Simulation', 
      subtitle: ruleName, // AI SIMULATION DATA FLOW FIX: Pass ruleName as subtitle
      category: simCategory,
      timestamp: 'Simulated',
      priority: 'low',
    };

    // Add both cards: Rule first (top), then Preview (behind it)
    setLocalCards(prev => [newRule, previewCard, ...prev]);
    
    // AI SIMULATION STATE FIX
    setLastCreatedRuleTitle(ruleName);
    
    showToast('Demo rule created — backend not connected', 'info');
  }, [showToast, setLastCreatedRuleTitle]);

  if (allCards.length === 0) {
    return (
      <EmptyState
        isFiltered={isFiltered}
        activeCategory={activeCategory}
        otherCategoryTasks={otherCategoryTasks}
        onCategoryPress={onCategoryPress}
        onCreateRule={handleCreateRule}
        lastCreatedRuleTitle={lastCreatedRuleTitle}
        setLastCreatedRuleTitle={setLastCreatedRuleTitle}
      />
    );
  }

  // Render cards in reverse order so top card is rendered last (on top)
  const cardElements = visibleCards
    .map((card, index) => {
      const isTopCard = index === 0;

      // Handle message card type
      if (card.type === 'message') {
        return (
          <StackedCard
            key={card.id}
            index={index}
            isTopCard={isTopCard}
            totalCards={visibleCards.length}
            priority={card.priority}
            onDismiss={direction => handleSwipeDismiss(card.id, direction)}
          >
            <SendMessageCard
              id={card.id}
              title={card.title}
              subtitle={card.subtitle}
              category={card.category}
              timestamp={card.timestamp}
              onSend={(message, attachments) =>
                onSendMessage?.(card.id, message, attachments)
              }
            />
          </StackedCard>
        );
      }

      // Default card type (approve, file, image, etc.) - fallback
      return (
        <StackedCard
          key={card.id}
          index={index}
          isTopCard={isTopCard}
          totalCards={visibleCards.length}
          priority={card.priority}
          onDismiss={direction => handleSwipeDismiss(card.id, direction)}
        >
          {/* // AI SIMULATION PREVIEW: Custom Rendering */}
          {card.id.startsWith('sim-preview-') ? (
            <div className="h-full flex flex-col">
              {/* Header */}
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 rounded-md bg-indigo-500/10 text-indigo-500">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    AiRA Preview
                  </h3>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                    Simulated Output
                  </p>
                </div>
              </div>

              {/* Content body based on type */}
              <div className="flex-1 rounded-xl bg-muted/40 border border-border/50 p-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
                
                { card.category === 'sim-mention' && (
                  <div className="space-y-4 relative z-10">
                    {/* Chat Bubble */}
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-muted-foreground ml-1">Rahul</span>
                      <div className="bg-white dark:bg-zinc-800 border border-border px-3 py-2 rounded-2xl rounded-tl-sm text-sm shadow-sm max-w-[90%]">
                        hey <span className="text-indigo-500 font-medium">@Aashutosh</span> can you review this?
                      </div>
                    </div>
                    {/* AiRA Annotation */}
                    <div className="flex gap-2 items-start mt-2">
                       <Sparkles className="h-3.5 w-3.5 text-indigo-500 mt-0.5 shrink-0" />
                       <p className="text-sm text-indigo-600 dark:text-indigo-400">
                         You were mentioned in &quot;Family Group&quot;
                       </p>
                    </div>
                  </div>
                )}

                { card.category === 'sim-summary' && (
                  <div className="space-y-3 relative z-10">
                    <h4 className="font-medium text-sm flex items-center gap-2 text-foreground">
                      <span className="text-lg">☀️</span> Morning Intelligence
                    </h4>
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                        <span><strong className="text-foreground">23 new</strong> messages in College Group</span>
                      </li>
                      <li className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                        <span><strong className="text-foreground">2 meetings</strong> today</span>
                      </li>
                      <li className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                        <span><strong className="text-foreground">1 important</strong> email</span>
                      </li>
                    </ul>
                  </div>
                )}

                { card.category === 'sim-email' && (
                  <div className="space-y-3 relative z-10">
                    <div className="flex items-center justify-between">
                       <h4 className="font-medium text-sm text-foreground">AiRA Alert</h4>
                       <span className="text-[10px] font-bold px-1.5 py-0.5 bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 rounded">HIGH PRIORITY</span>
                    </div>
                    
                    <div className="bg-background rounded-lg border border-border p-3 shadow-sm">
                      <p className="text-xs text-muted-foreground mb-1">Subject</p>
                      <p className="text-sm font-medium text-foreground">Offer Letter - Senior Engineer</p>
                    </div>

                    <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                      Marked as important and highlighted for you
                    </p>
                  </div>
                )}
                
                { card.category === 'sim-generic' && (
                  <div className="flex items-center justify-center h-full text-center p-4">
                     <p className="text-sm text-muted-foreground">
                       Simulation ready for: <br/>
                       {/* AI SIMULATION STATE FIX: Use global state if valid, else fallback to card subtitle */}
                       <span className="font-medium text-foreground">
                         {lastCreatedRuleTitle || card.subtitle}
                       </span>
                     </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            // Standard Card Rendering
            <div className="h-full flex flex-col space-y-3">
              <h3 className="text-lg font-semibold text-foreground line-clamp-2">
                {card.title}
              </h3>
              {card.subtitle && (
                <p className="text-sm text-muted-foreground line-clamp-1">
                  {card.subtitle}
                </p>
              )}
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="capitalize">{card.category}</span>
                <span>|</span>
                <span>{card.timestamp}</span>
              </div>
              {/* DEMO INTERACTION: Visual feedback for created rule */}
              {card.id.startsWith('temp-rule-') && (
                <div className="mt-auto pt-4 space-y-3">
                  <div className="rounded-lg bg-green-500/10 text-green-600 px-3 py-2 text-sm font-medium border border-green-500/20 text-center">
                    Rule Active
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleResetDemo();
                    }}
                    className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors py-2"
                  >
                    Reset Demo
                  </button>
                </div>
              )}
            </div>
          )}
        </StackedCard>
      );
    })
    .reverse();

  // Calculate container height based on card stack - use flex-1 to fill available space
  const stackOffset = (Math.min(visibleCards.length, 3) - 1) * 8;

  return (
    <div
      className={cn(
        'relative w-full flex-1 min-h-[400px] overflow-y-hidden overflow-x-hidden',
        className,
      )}
      style={{ paddingBottom: stackOffset }}
    >
      <AnimatePresence mode="popLayout">{cardElements}</AnimatePresence>


    </div>
  );
}
