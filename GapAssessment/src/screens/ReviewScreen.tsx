import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import type { ReviewScreenProps } from '../navigation/types';
import { getDeckById } from '../data/decks';
import type { Card, CardAnswer } from '../types';
import { loadDeckState, markDeckCompleted } from '../storage/deckStorage';
import { recordCompletion } from '../storage/metricsStorage';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface FlaggedCard extends Card {
  answer: CardAnswer;
}

export function ReviewScreen({ route, navigation }: ReviewScreenProps) {
  const { deckId } = route.params;
  const [flaggedCards, setFlaggedCards] = useState<FlaggedCard[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadReview = useCallback(async () => {
    const state = await loadDeckState(deckId);
    const deck = getDeckById(deckId);
    if (!state || !deck) return;

    // Mark deck as completed
    if (!state.completedAt) {
      await markDeckCompleted(deckId);
      await recordCompletion(deckId);
    }

    // Filter cards marked "preciso melhorar"
    const flagged = deck.cards
      .filter((card: Card) => state.answers[card.id]?.response === 'preciso-melhorar')
      .map((card: Card) => ({
        ...card,
        answer: state.answers[card.id],
      }))
      .sort((a: Card, b: Card) => {
        const indexA = deck.cards.findIndex((c: Card) => c.id === a.id);
        const indexB = deck.cards.findIndex((c: Card) => c.id === b.id);
        return indexA - indexB;
      });

    setFlaggedCards(flagged);
  }, [deckId]);

  useEffect(() => {
    loadReview();
  }, [loadReview]);

  const toggleExpand = (cardId: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(expandedId === cardId ? null : cardId);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Home')}
          style={styles.backButton}
        >
          <Text style={styles.backText}>← Voltar ao início</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {flaggedCards.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🎉</Text>
            <Text style={styles.emptyTitle}>Tudo certo!</Text>
            <Text style={styles.emptySubtitle}>
              Você não marcou nenhum item como "preciso melhorar". Parabéns!
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.title}>Itens para melhorar</Text>
            <Text style={styles.subtitle}>
              {flaggedCards.length} {flaggedCards.length === 1 ? 'item' : 'itens'} para trabalhar
            </Text>

            <View style={styles.list}>
              {flaggedCards.map((card) => {
                const isExpanded = expandedId === card.id;
                return (
                  <TouchableOpacity
                    key={card.id}
                    style={styles.reviewItem}
                    onPress={() => toggleExpand(card.id)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.itemHeader}>
                      <Text style={styles.itemTitle}>📋 {card.affirmacao}</Text>
                      <Text style={styles.expandIcon}>{isExpanded ? '▲' : '▼'}</Text>
                    </View>
                    <Text style={styles.itemResumo}>{card.resumoDica}</Text>

                    {isExpanded && (
                      <View style={styles.expandedContent}>
                        <View style={styles.dicaBox}>
                          <Text style={styles.dicaLabel}>💡 Dica completa</Text>
                          <Text style={styles.dicaText}>{card.dica}</Text>
                        </View>
                        <View style={styles.passosBox}>
                          <Text style={styles.passosLabel}>👣 Passos</Text>
                          {card.passos.map((passo, idx) => (
                            <Text key={idx} style={styles.passoText}>
                              {idx + 1}. {passo}
                            </Text>
                          ))}
                        </View>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingTop: 50,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 24,
  },
  list: {
    gap: 12,
  },
  reviewItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  itemTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    lineHeight: 20,
  },
  expandIcon: {
    fontSize: 12,
    color: '#AAA',
  },
  itemResumo: {
    fontSize: 13,
    color: '#888',
    marginTop: 6,
    lineHeight: 18,
  },
  expandedContent: {
    marginTop: 16,
    gap: 12,
  },
  dicaBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
  },
  dicaLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 6,
  },
  dicaText: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 20,
  },
  passosBox: {
    gap: 4,
  },
  passosLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 6,
  },
  passoText: {
    fontSize: 13,
    color: '#495057',
    lineHeight: 18,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
  },
});
