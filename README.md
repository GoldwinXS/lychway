# Lychway

You walked the dead to their graves, until you were laid in one yourself. Now a bell is waking them all, and it woke you too.

A dark action game seen from above, with loot: cut through the walking dead, find better gear, and choose what kind of fighter you become.

**Play it: https://goldwinxs.github.io/lychway/** (phone, tablet or computer, nothing to install)

![The title: an open grave in the rain](img/share.jpg)

## What's in it

- **Four classes:** Knight, Reaver, Pyromancer and Gravedigger, each with several ways to build them.
- **Six acts,** each in a very different land.
- **Loot that shows:** what you find is what your hero wears, and a bag where big things take real space.

![A camp by a fire](img/camp.jpg)

## Controls

| | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk | W A S D, or hold the mouse | left thumb, anywhere |
| Strike | left button (you can change what it does) | the weapon button, held |
| Rites (your spells) | right button, Q E R | their buttons |
| Roll | Space | the roll button |
| Drink: life, Anima | 1, 2 | the flasks |
| Pick up, open, talk | F | tap what's shown |
| Bag, rites, map | I, K, M | their buttons |
| Menu | P or Esc | the button with three bars |
| Full screen | V | the button by the map |

It needs WebGL 2, which any recent Chrome, Safari, Edge or Firefox has. The first visit downloads about 20 MB before the title, and the rest comes as you go.

## Your heroes

They're kept in your own browser, and the game sends nothing anywhere. To move a hero to another device, or keep a copy, open **Heroes**, press the button at the top right and save a file. On the other device, choose **Load a saved hero** on the title.

## Running it yourself

It's plain JavaScript and WebGL 2, with no libraries and no build step. Serve the folder with any web server and open it:

```
python3 -m http.server
```

Before a push, run `node tools/stamp.js`, so that browsers don't mix old scripts with new ones.

What wasn't made for this game (three fonts and the recorded instruments) is listed in [CREDITS.md](CREDITS.md).
