# companion-module-wallenmedia-cybercaster

A [Bitfocus Companion](https://bitfocus.io/companion) module for
**[CyberCaster](https://cybercaster.se/)** by [Wallen Media](https://cybercaster.se/).

CyberCaster is a live streaming platform built for meetings that have an agenda — council
chambers, committees and conferences. It puts the current speaker and agenda item on
screen, carries voting results and audience questions, and publishes the stream to
viewers.

This module brings that control to a Stream Deck or any Companion surface, so an operator
can run the broadcast from hardware buttons instead of a browser window.

## What you can do

- **Speakers** — put the current speaker on screen, or clear it
- **Chapters** — step through the agenda, trigger the focused item, clear the current one
- **Broadcast** — pause and resume a live stream, with a button that shows the state in
  colour: scheduled, live, paused or ended
- **Info** — live viewer counts, the current chapter, and connection status at a glance

Ready-made presets ship for all of it, in **English or Swedish**.

## Getting started

1. Install the module in Companion and add a **CyberCaster** connection.
2. Set **Target IP** to the machine running CyberCaster (`127.0.0.1` if it is the same
   machine) and **Target Port** to match.
3. Drag presets onto your buttons from the **Info**, **Speakers**, **Chapters** and
   **Broadcast** sections.

CyberCaster accepts the Companion connection on port **5000** by default. The port lives
under **Settings → Advanced → Companion** in CyberCaster, where the connection can also be
turned off.

Full documentation of every action, feedback and variable is in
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
