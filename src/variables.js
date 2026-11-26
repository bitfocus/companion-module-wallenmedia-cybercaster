export async function UpdateVariableDefinitions(self) {
	self.setVariableDefinitions({
		speaker: { name: 'Current speaker' },
		next_speaker: { name: 'Next speaker' },
		chapter: { name: 'Current chapter' },
		focused_chapter: { name: 'Focused chapter' },
		voting_url: { name: 'URL to voting graph' },
		qa_url: { name: 'URL to QA speakerscreen' },
		video_id: { name: 'CyberCaster video ID' },
		client_id: { name: 'CyberCaster client ID' },
		viewers_current: { name: 'Number of viewers right now' },
		viewers_max: { name: 'Maximum number of viewers' },
		player_message: { name: 'Message in online player' },
		broadcast_state: { name: 'Broadcast state' },
	})
}
