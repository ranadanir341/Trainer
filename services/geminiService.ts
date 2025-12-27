
import { GoogleGenAI, Type } from "@google/genai";
import { PlayerStats, ValorantRank, Routine, CompetitiveLog, AppState } from "../types";

const getAi = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface SyncResponse {
  rank?: ValorantRank;
  currentRR?: number;
  riotId?: string;
  stats: PlayerStats;
}

/**
 * TRACKER.GG PARSER
 * Optimized for high-fidelity data extraction from Tracker.gg text dumps.
 */
export const parseStatsFromText = async (rawText: string, mode: 'Comp' | 'Swift'): Promise<SyncResponse | null> => {
  const ai = getAi();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        USER DATA STREAM:
        MODE: ${mode}
        SOURCE_CORE: tracker.gg
        PAYLOAD: "${rawText.substring(0, 18000)}" 
        
        INSTRUCTIONS:
        1. Identify the user's Riot ID (Name#Tag).
        2. Identify the current Competitive Rank.
        3. Extract precise RR (0-100).
        4. Extract K/D, Headshot %, Win %, and ADR.
        5. Identify Top 3 Agents + their specific win rates and K/Ds.
        6. Return ONLY a strict JSON object.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riotId: { type: Type.STRING },
            rank: { type: Type.STRING },
            currentRR: { type: Type.NUMBER },
            kdRatio: { type: Type.NUMBER },
            headshotPercentage: { type: Type.NUMBER },
            winPercentage: { type: Type.NUMBER },
            avgDamagePerRound: { type: Type.NUMBER },
            topAgents: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  matches: { type: Type.NUMBER },
                  winRate: { type: Type.NUMBER },
                  kd: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    
    let matchedRank: ValorantRank | undefined = undefined;
    if (result.rank) {
      matchedRank = Object.values(ValorantRank).find(r => 
        result.rank.toLowerCase().includes(r.toLowerCase().split(' ')[0])
      );
    }

    return {
      riotId: result.riotId,
      rank: matchedRank,
      currentRR: result.currentRR,
      stats: {
        kdRatio: result.kdRatio || 0,
        headshotPercentage: result.headshotPercentage || 0,
        winPercentage: result.winPercentage || 0,
        avgDamagePerRound: result.avgDamagePerRound || 0,
        topAgents: (result.topAgents || []).slice(0, 3)
      }
    };
  } catch (e) {
    console.error("Critical: Data stream decryption failed", e);
    return null;
  }
};

export const getPerformanceInsights = async (state: AppState) => {
  const ai = getAi();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `SYSTEM COMMAND: Perform deep tactical analysis on Agent ${state.settings.riotId || 'Unknown'}.
    
    DATASETS:
    - COMPETITIVE: ${JSON.stringify(state.settings.compStats)}
    - SWIFTPLAY: ${JSON.stringify(state.settings.swiftplayStats)}
    - AGENT_POOL: ${JSON.stringify(state.settings.compStats?.topAgents)}
    - TRAINING_SESSIONS: ${state.trainingLogs.length} entries.
    - CURRENT_LEVEL: ${state.currentRank} (RR: ${state.settings.currentRR})
    
    OBJECTIVES:
    1. CROSS-MODE MECHANICAL AUDIT: Detect gaps between Swiftplay (raw aim) and Comp (clutch).
    2. AGENT BIOMECHANICS: Provide specific tips for their #1 Agent. (e.g. if Jett: focus on dash-re-clears, if Cypher: focus on crosshair placement).
    3. EFFICIENCY RATING: Is their current training volume translating to Win%?
    4. PROTOCOL: Output 4 specific, brutal, and effective drills.
    
    STYLE: Cold, high-level Esports Coach. No fluff. Strictly tactical.`
  });
  return response.text;
};

export const generateAIRoutine = async (userPrompt: string, currentRank: string): Promise<Routine | null> => {
  const ai = getAi();
  const resp = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `GENERATE_ROUTINE_PROTOCOL: ${currentRank} | GOAL: ${userPrompt}. Provide a structured Valorant training routine.`,
    config: { 
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: 'Unique identifier for the routine' },
          name: { type: Type.STRING, description: 'Name of the routine' },
          description: { type: Type.STRING, description: 'Brief overview of the training goals' },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                duration: { type: Type.NUMBER, description: 'Duration in seconds' },
                reps: { type: Type.NUMBER, description: 'Number of repetitions' },
                focusType: { type: Type.STRING, description: 'Focus area (e.g., Flicking, Tracking)' }
              },
              required: ['id', 'name', 'description', 'duration', 'reps', 'focusType']
            }
          }
        },
        required: ['id', 'name', 'description', 'exercises']
      }
    }
  });
  return JSON.parse(resp.text || '{}');
};
