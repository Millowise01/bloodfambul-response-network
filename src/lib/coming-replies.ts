type Reply = { id: string; request_id: string; donor_id: string; response: string };

// Baseline an existing snapshot, then detect transitions, not repeated refreshes.
export function comingTransitions(previous: Map<string, string> | null, replies: Reply[]) {
 const snapshot = new Map(replies.map(reply => [reply.id, reply.response]));
 const coming = previous === null ? [] : replies.filter(reply => reply.response === 'coming' && previous.get(reply.id) !== 'coming');
 return { snapshot, coming };
}