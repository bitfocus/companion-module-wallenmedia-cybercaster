## CyberCaster

Control a [CyberCaster](https://cybercaster.se/) live broadcast from Companion: set the
speaker and chapter on screen, step through the agenda, pause and resume the stream, and
show live viewer counts on your buttons.

### Before you connect

The Companion connection is **enabled by default** in CyberCaster, listening on port
**5000**.

To change the port, or to turn the connection off, open CyberCaster and go to
**Settings → Advanced → Companion**.

### Configuration

| Field                      | Description                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| **Target IP**              | The machine running CyberCaster. Use `127.0.0.1` if Companion runs on the same machine.           |
| **Target Port**            | Must match the port in CyberCaster's **Settings → Advanced → Companion**. Default `5000`.         |
| **Preset button language** | Text on the preset buttons — English or Svenska. Buttons you have already placed are not changed. |

The connection status turns green once CyberCaster accepts the connection. If it stays
red, check that CyberCaster is running, that the Companion connection is still enabled in
its settings, and that the port matches on both sides.

### Actions

| Action              | Description                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------ |
| **Set Speaker**     | Puts a speaker name on screen. Send an empty name to clear it.                                         |
| **Set Chapter**     | Puts a chapter title on screen. Send an empty title to clear it.                                       |
| **Chapter up**      | Moves the focus up the chapter list.                                                                   |
| **Chapter down**    | Moves the focus down the chapter list.                                                                 |
| **Trigger Chapter** | Makes the focused chapter the current one.                                                             |
| **Toggle Pause**    | Pauses a live broadcast, or resumes a paused one. Does nothing if the broadcast is not live or paused. |

### Feedbacks

| Feedback                | Turns on when                                   |
| ----------------------- | ----------------------------------------------- |
| **Connected**           | The module is connected to CyberCaster.         |
| **Has speaker**         | A speaker name is currently on screen.          |
| **Has chapter**         | A chapter title is currently on screen.         |
| **Broadcast scheduled** | The broadcast is scheduled but has not started. |
| **Broadcast live**      | The broadcast is live.                          |
| **Broadcast paused**    | The broadcast is paused.                        |
| **Broadcast ended**     | The broadcast has ended.                        |

### Variables

| Variable          | Description                                                                          |
| ----------------- | ------------------------------------------------------------------------------------ |
| `speaker`         | Current speaker                                                                      |
| `next_speaker`    | Next speaker                                                                         |
| `chapter`         | Current chapter                                                                      |
| `focused_chapter` | Chapter currently focused in the list                                                |
| `voting_url`      | URL to the voting graph                                                              |
| `qa_url`          | URL to the Q&A speaker screen                                                        |
| `video_id`        | CyberCaster video ID                                                                 |
| `client_id`       | CyberCaster client ID                                                                |
| `viewers_current` | Viewers watching right now                                                           |
| `viewers_max`     | Maximum number of viewers                                                            |
| `player_message`  | Message shown in the online player                                                   |
| `broadcast_state` | Broadcast state as a number — `200` scheduled, `300` live, `350` paused, `400` ended |

### Presets

Ready-made buttons are grouped into **Info**, **Speakers**, **Chapters** and
**Broadcast**. The Broadcast state button changes colour and text with the broadcast:
scheduled, live, paused or ended.

### Support

Report a problem on the
[issue tracker](https://github.com/bitfocus/companion-module-wallenmedia-cybercaster/issues).
For CyberCaster itself, see [cybercaster.se](https://cybercaster.se/).
