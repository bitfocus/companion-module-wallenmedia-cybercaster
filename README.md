<p align="center">
  <img src="./docs/cybercaster-logo.svg" alt="CyberCaster" width="420">
</p>

# companion-module-wallenmedia-cybercaster

A [Bitfocus Companion](https://bitfocus.io/companion) module for
**[CyberCaster](https://cybercaster.se/)** by
**[Wallen Media](https://www.wallenmedia.se/)**.

CyberCaster is a live streaming platform for meetings that run to an agenda. It shows
viewers who is speaking and which item is being discussed, and it writes those moments
into the recording as it goes — so the on-demand version arrives already indexed into
chapters, with no post-production pass.

This module puts that on a Stream Deck, and it works in **both directions**.

## Companion → CyberCaster: run the broadcast from hardware

Step through the agenda, trigger the focused chapter, clear the speaker or chapter
currently on screen, and pause or resume the stream — without leaving the desk or
hunting for a browser window.

Sending a speaker name that CyberCaster has not seen before **creates that speaker on the
fly**, so an unscheduled contributor can be put on screen from a button.

## CyberCaster → Companion: the broadcast as live variables

The connection also feeds CyberCaster's live state back into Companion as variables —
current and next speaker, current and focused chapter, viewer counts, broadcast state.

That matters because Companion variables are shared across _every_ connection. The
speaker name CyberCaster is showing to viewers can drive a **vMix lower third**, an OBS
text source, or a title on any other device Companion talks to. One name, entered once,
appearing consistently everywhere — instead of an operator typing it twice and the stream
and the lower third disagreeing.

The same goes for viewer counts and broadcast state: put them on a button, drive a
tally light, or trigger something when the stream goes live.

## What you get

|               |                                                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Actions**   | Set speaker · clear speaker · clear chapter · chapter up, down and trigger · toggle pause                                  |
| **Feedbacks** | Connected · has speaker · has chapter · broadcast scheduled / live / paused / ended                                        |
| **Variables** | Speaker, next speaker, chapter, focused chapter, viewer counts, broadcast state, voting and Q&A URLs, video and client IDs |
| **Presets**   | Ready-made buttons grouped into Info, Speakers, Chapters and Broadcast — in **English or Swedish**                         |

## Getting started

1. Install the module in Companion and add a **CyberCaster** connection.
2. Set **Target IP** to the machine running CyberCaster (`127.0.0.1` if it is the same
   machine) and **Target Port** to match.
3. Drag presets onto your buttons.

CyberCaster accepts the Companion connection on port **5000** by default. The port lives
under **Settings → Advanced → Companion** in CyberCaster, where the connection can also
be turned off.

Every action, feedback and variable is documented in
**[HELP.md](./companion/HELP.md)** — the same text Companion shows from the connection's
help button.

## Development

Requires Node 26 and Yarn 4 (via Corepack).

```sh
yarn install
yarn package        # build a .tgz the way CI does
```

To run the module from source, point Companion's **Developer modules path** at the
_parent_ directory of this repository, then enable developer modules in Companion's
settings.

## Support

- Problems with the module: [open an issue](https://github.com/bitfocus/companion-module-wallenmedia-cybercaster/issues)
- CyberCaster itself: [cybercaster.se](https://cybercaster.se/)

## License

[MIT](./LICENSE)
