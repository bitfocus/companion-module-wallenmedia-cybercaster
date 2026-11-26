export async function UpdateVariableDefinitions(self) {
	self.setVariableDefinitions([
		{ variableId: 'speaker', name: 'Current speaker' },
		{ variableId: 'next_speaker', name: 'Next speaker' },
		{ variableId: 'chapter', name: 'Current chapter' },
		{ variableId: 'focused_chapter', name: 'Focused chapter' },
		{ variableId: 'voting_url', name: 'URL to voting graph' },
		{ variableId: 'qa_url', name: 'URL to QA speakerscreen' },
		{ variableId: 'video_id', name: 'CyberCaster video ID' },
		{ variableId: 'client_id', name: 'CyberCaster client ID' },
		{ variableId: 'viewers_current', name: 'Number of viewers right now' },
		{ variableId: 'viewers_max', name: 'Maximum number of viewers' },
		{ variableId: 'player_message', name: 'Message in online player' },
		{ variableId: 'broadcast_state', name: 'Broadcast state' }
	])
}
