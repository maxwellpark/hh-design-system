extends RefCounted
## A web build's word to the page it runs in.


## Call once the first screen can be used. shipwright's `web-check --ready-marker` waits for it; elsewhere than on the web it does nothing.
## Returns whether the page was told.
static func mark_ready() -> bool:
	if not OS.has_feature("web"):
		return false
	JavaScriptBridge.eval("document.documentElement.dataset.ready = '1'", true)
	return true
