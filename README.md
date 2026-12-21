# pi-as-you-go [![NPM Version](https://img.shields.io/npm/v/pi-as-you-go)](https://www.npmjs.com/package/pi-as-you-go)

pi-as-you-go is an extension for [pi-coding-agent](https://www.npmjs.com/package/@earendil-works/pi-coding-agent) that adds support for [PPQ.ai](https://ppq.ai/) & [NanoGPT](https://nano-gpt.com/) providers.


## Info

To see the potential benefits of using pay-as-you-go and accountless AI providers, see https://github.com/earendil-works/pi/discussions/2483


## Install/use

Install it with:

```
pi install npm:pi-as-you-go
```

Or from git directly:

```
pi install git:github.com/tarsgate/pi-as-you-go
```

Or if you want to use it without installing, use the `-e` flag (alias for `--extension`):

```
pi -e npm:pi-as-you-go
```

Or from git directly:

```
pi --extension git:github.com/tarsgate/pi-as-you-go
```


## Setup/auth

You can authenticate with an [auth.json](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/providers.md#auth-file) file to hook your key, e.g.:

```
{
  "ppq": { "type": "api_key", "key": "sk-..." },
  "nanogpt": { "type": "api_key", "key": "sk-nano-..." }
}
```

And place in `~/.pi/agent/auth.json`.

Using env vars (PPQ_API_KEY, NANOGPT_API_KEY) is also supported but not recommended, because security tools like [skynot](https://github.com/tarsgate/skynot) or [pi-less-yolo](https://github.com/cjermain/pi-less-yolo) might not work well with env vars OOTB.

---

## History

A previous name of this extension was `awto-pi-lot` because at first it only included support for PPQ provider and its most important virtual model "AutoClaw". The old tags for this old package name are prefixed with `v2.` or `v3.`, while new tags for `pi-as-you-go` NPM package don't have a `v` anymore and start from `0.x`.

This repo used to be a fork of 'pi-mono' before becoming just a custom-provider extension (that's why there's so many people listed as Contributors on the right side of GitHub's UI). In order to retrieve the history of that old effort, check out tag `v0.60.0` (commit b0026866bf3459e06afb244f8b4334bc3782f7b0) and apply the patches in folder `patches/old/` on top of it.


## License

MIT
