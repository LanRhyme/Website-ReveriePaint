# Multiplayer Collab (Beta)

ReveriePaint supports real-time online collaborative painting (Collab): with a 6-character room code or the public room lobby, several artists can paint on the same canvas in sync.

::: warning Version compatibility
The Collab transport protocol changes between major versions, so make sure the host and every joining member run the **same version** of ReveriePaint (for example all on v1.11.1+); joining across major versions may not be compatible.
:::

## Creating and joining a Collab room

### Hosting a Collab

- **Host from a new canvas**: on the **New Canvas** page tick **Host as Collab Room**. Once created, a 6-character room code is generated automatically and the room waits for members
- **Host from an existing canvas**: on the hosting page or in the gallery artwork details menu choose **Host Collab from Canvas** to use an existing local artwork as the Collab's starting canvas
- **Room settings**: set the room name, public-listing visibility, join password, the host-approval toggle, the maximum number of artists and the save permission policy; after the room is open the host can still **change these room settings live**

### Joining a Collab

- **Straight in with a room code**: type or one-tap paste the 6-character room code in the **Collab** lobby on the home page
- **Public room lobby**: browse the public rooms that are online right now in the Collab lobby, then request to join or enter the password

## Layer ownership & permission management

So nobody accidentally paints over someone else's work, every layer in a Collab has explicit ownership permissions:

| Permission type | Description |
| :--- | :--- |
| **Personal layer** | Belongs to a specific artist; only they can paint on and modify it, everyone else sees it read-only |
| **Shared layer** | Every member in the room can paint on and edit it together |
| **Locked layer / background layer** | Only the host can modify the canvas background; any stroke change to a locked layer is forbidden |

- The layer panel marks each layer with its owner badge, so you can pick out your own layers quickly

## Save policy (Own Layers Only vs full artwork)

When hosting, the host can set the save policy for this Collab:

- **Allow saving the full artwork**: any member and the host can save or export the complete Collab artwork including every member's layers at any time
- **Lock to Own Layers Only**: the host is restricted too, and export and full saving are disabled while the room is live; after you leave or the Collab ends, the app removes other artists' personal layers automatically, keeping only **your own layers, shared layers and the background layer** to save as a local project

If you leave or close the room before saving locally, a confirmation prompt appears, and the saved local project is tagged **Collab** automatically.

## Canvas collaboration & room management

- **Quick canvas chat and coordinate pings**: during a Collab you can send quick chat messages and drop coordinate pings on the canvas, and **one-tap locate a member's cursor** to jump quickly to the area a teammate is painting
- **Host actions**: approve join requests, remove members, transfer host and close the room (each guarded by a second confirmation)

## Network acceleration, auto relay & reconnect

- **Direct connection with automatic relay fallback**: P2P is tried first for the lowest latency; when a direct connection stalls on a complicated network, the app switches to a dedicated relay node automatically, and the panel also offers a manual force-relay toggle and a sync progress bar
- **Reconnect after a drop or backgrounding**: after a short disconnect caused by network jitter or switching apps, reconnecting keeps your original member identity (including a window for a disconnected host to reclaim the room) and restores canvas progress in one tap; the room is renewed automatically as painting continues
- **Collab limits**: resizing or cropping the canvas and some special layer/mask types are not supported while a Collab is running
