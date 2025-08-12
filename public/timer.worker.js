// public/timer.worker.js
let timerId = null;
let timeLeft = 0;

self.onmessage = function(e) {
  const { command, value } = e.data;

  if (command === 'start') {
    timeLeft = value;
    
    // Clear any existing timer
    if (timerId) clearInterval(timerId);

    timerId = setInterval(() => {
      if (timeLeft > 0) {
        timeLeft--;
        self.postMessage({ type: 'tick', timeLeft });
      } else {
        self.postMessage({ type: 'done' });
        clearInterval(timerId);
        timerId = null;
      }
    }, 1000);
  } else if (command === 'stop') {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }
};