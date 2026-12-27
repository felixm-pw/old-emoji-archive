# Old emoji archive

Classic chat emoji, offered as one-click **Custom Packs** in [Hyper](https://github.com/felixm-pw/Hyper) under **Settings → Emoji & Stickers → Emoji**. Hyper reads the list from here each time that page opens, so adding a pack doesn't need a new version of Hyper.

| Pack | Folder | Emoji | Type | Emoji from | Logo from |
| --- | --- | --- | --- | --- | --- |
| MSN Messenger | `msn` | 80 | `:msn_smile:` | [bernzrdo/msn-emoticons](https://github.com/bernzrdo/msn-emoticons) | [Sebastian Wallroth](https://commons.wikimedia.org/wiki/File:MSN_messenger_icon.png) (public domain) |
| WeChat | `wechat` | 109 | `:wc_smile:` | [Nauxscript/wechat-stickers-data](https://github.com/Nauxscript/wechat-stickers-data) | [Simple Icons](https://simpleicons.org) (CC0) |
| Yahoo Messenger | `yahoo` | 119 | `:ym_happy:` | [chinhodado/ym_emo_fb](https://github.com/chinhodado/ym_emo_fb) | [KDE Kopete](https://github.com/KDE/kopete) (GPL / LGPL) |

## Structure

```
packs.json          the list Hyper reads, written by build.mjs
build.mjs
msn/
  pack.json         { "name": "MSN Messenger", "prefix": "msn_" }
  logo.png
  emoji/
    smile.png       typed as :msn_smile:
```

## Add or change a pack

1. Make a folder with a short lowercase name, such as `skype`.
2. Add `pack.json`, a square `logo.png` and an `emoji` folder. File names become the emoji names. Use PNG, GIF or WebP, up to 256 KB each and 300 per pack.
3. Run `node build.mjs`. It checks everything and updates `packs.json`, or says what to fix.
4. Commit and push. Hyper shows it within about five minutes.

People who already have a pack see an **Add missing emoji** link when it gains new ones.

**Don't rename a pack's folder or an emoji's file once it's published.** Hyper recognises them by those names, so a renamed one looks new. The `name` in `pack.json` is safe to change. Keep this repository public.

## Rights

The emoji belong to their original owners. This is a fan archive with no connection to Microsoft, Tencent or Yahoo, and the names and logos are their trademarks.
