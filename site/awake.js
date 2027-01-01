let lock = null
let wanted = false
let generation = 0

function showAwake(message = '') {
 const toggle = document.querySelector('#awake')
 if (!toggle) return
 toggle.disabled = message === "Turning on…"
 toggle.setAttribute('aria-checked', String(!!lock && !lock.released))
 document.querySelector('#wakeStatus').textContent = message
}

function releaseScreen() {
 generation++
 const old = lock
 lock = null
 if (old && !old.released) old.release().catch(() => {})
 showAwake()
}

function stopAwake() {
 wanted = false
 releaseScreen()
}

async function requestScreen() {
 if (!wanted || document.hidden || lock) return
 const attempt = ++generation
 if (!navigator.wakeLock?.request) {
  wanted = false
  showAwake('This browser doesn’t support keeping the screen awake. Try opening the recipe in Safari.')
  return
 }
 showAwake('Turning on…')
 try {
  const acquired = await navigator.wakeLock.request('screen')
  if (attempt !== generation || document.hidden || !wanted) {
   await acquired.release()
   return
  }
  lock = acquired
  acquired.addEventListener('release', () => {
   if (lock !== acquired) return
   lock = null
   showAwake(document.hidden ? '' : 'Your device turned this off. Tap the switch to try again.')
  }, {once:true})
  showAwake()
 } catch {
  if (attempt !== generation) return
  wanted = false
  showAwake('Couldn’t keep the screen awake. Check your battery settings and try again.')
 }
}

document.addEventListener('click', event => {
 if (!event.target.closest('#awake')) return
 if (lock) return stopAwake()
 wanted = true
 requestScreen()
})
document.addEventListener('visibilitychange', () => {
 if (document.hidden) releaseScreen()
 else requestScreen()
})
window.addEventListener('pagehide', stopAwake)
