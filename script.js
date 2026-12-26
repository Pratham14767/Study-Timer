
function $(id) { return document.getElementById(id); }
// ---------- 1) BUTTON SOUNDS ----------
// We MAKE the sounds with code (WebAudio) - no sound files needed.
// A sound = a tone (beep) whose pitch + volume quickly drop.
let audioCtx = null; // created on first click (browsers require that)
function beep(startPitch, endPitch, seconds, volume) {
  if (!audioCtx) audioCtx = new AudioContext();
  let osc = audioCtx.createOscillator(); // makes the tone
  let gain = audioCtx.createGain();      // controls volume
  osc.frequency.value = startPitch;
  osc.frequency.exponentialRampToValueAtTime(endPitch, audioCtx.currentTime + seconds);
  gain.gain.value = volume;
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + seconds);
  osc.connect(gain);
  gain.connect(audioCtx.destination); // destination = your speakers
  osc.start();
  osc.stop(audioCtx.currentTime + seconds);
}
function clickSound() { beep(900, 300, 0.07, 0.2); }  // small buttons
function clunkSound() { beep(180, 55, 0.22, 0.7); }   // big red buzzer
function chimeSound() {                               // timer finished
  beep(880, 880, 0.4, 0.3);
  setTimeout(function() { beep(1320, 1320, 0.5, 0.3); }, 180);
}
// ---------- 2) TIMER ----------
let secondsLeft = 25 * 60; // start at 25 minutes
let timerRunning = false;
let timerInterval = null;  // will hold the repeating tick
// Write secondsLeft into the 3 boxes as HH MM SS
function showTime() {
  let h = Math.floor(secondsLeft / 3600);
  let m = Math.floor(secondsLeft % 3600 / 60);
  let s = secondsLeft % 60;
  // padStart(2, "0") turns 5 into "05"
  $("hours").value   = String(h).padStart(2, "0");
  $("minutes").value = String(m).padStart(2, "0");
  $("seconds").value = String(s).padStart(2, "0");
}
// Read what YOU typed in the boxes -> secondsLeft
function readTypedTime() {
  let h = parseInt($("hours").value) || 0;   // || 0 means "empty = 0"
  let m = parseInt($("minutes").value) || 0;
  let s = parseInt($("seconds").value) || 0;
  secondsLeft = h * 3600 + m * 60 + s;
}
// Runs once every second while the timer is going
function tick() {
  secondsLeft = secondsLeft - 1;
  if (secondsLeft <= 0) {
    secondsLeft = 0;
    stopTimer();
    $("done-message").style.display = "block"; // show "time's up!"
    chimeSound();
  }
  showTime();
}
function startTimer() {
  readTypedTime();
  if (secondsLeft <= 0) return; // nothing to count down
  $("done-message").style.display = "none";
  timerRunning = true;
  $("buzzer").classList.add("pressed"); // button stays squashed
  timerInterval = setInterval(tick, 1000); // tick every 1000ms = 1s
}
function stopTimer() {
  timerRunning = false;
  $("buzzer").classList.remove("pressed");
  clearInterval(timerInterval);
}
// Clicking the big red button starts OR pauses
$("buzzer").onclick = function() {
  clunkSound();
  if (timerRunning) {
    stopTimer();
    showTime(); // keep the remaining time in the boxes
  } else {
    startTimer();
  }
};
showTime(); // draw 00 25 00 when the page loads
// ---------- 3) TO DO LIST ----------
// Tasks are saved in localStorage = tiny storage inside
// your browser, so they are still there after a refresh.
let tasks = JSON.parse(localStorage.getItem("my-tasks") || "[]");
// Each task looks like: { text: "maths homework", done: false }
function saveTasks() {
  localStorage.setItem("my-tasks", JSON.stringify(tasks));
}
// Rebuild the visible list from the tasks array
function showTasks() {
  let list = $("todo-list");
  list.innerHTML = ""; // clear old list first
  tasks.forEach(function(task, index) {
    let li = document.createElement("li");
    if (task.done) li.className = "done";
    let checkBtn = document.createElement("button");
    checkBtn.className = "check-btn";
    checkBtn.textContent = task.done ? "✓" : "○";
    checkBtn.onclick = function() {
      clickSound();
      task.done = !task.done; // flip true<->false
      saveTasks();
      showTasks();
    };
    let text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text; // textContent = safe, no HTML tricks
    let deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "✕";
    deleteBtn.onclick = function() {
      clickSound();
      tasks.splice(index, 1); // remove 1 task at this position
      saveTasks();
      showTasks();
    };
    li.append(checkBtn, text, deleteBtn);
    list.append(li);
  });
}
function addTask() {
  let text = $("todo-input").value.trim(); // trim removes spaces
  if (text === "") return;                 // ignore empty tasks
  clickSound();
  tasks.push({ text: text, done: false });
  $("todo-input").value = ""; // clear the box
  saveTasks();
  showTasks();
}
$("todo-add").onclick = addTask;
// Also add when pressing Enter in the box
$("todo-input").onkeydown = function(event) {
  if (event.key === "Enter") addTask();
};
showTasks(); // draw saved tasks when the page loads
// ---------- 4) MUSIC PLAYER ----------
// >>> EDIT THIS LIST to use your own songs! <<<
// Just change the name + link. Add/remove lines freely.
let TRACKS = [
  { name: "Study Mix 1", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { name: "Study Mix 2", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { name: "Study Mix 3", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
  { name: "Study Mix 4", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3" },
  { name: "Study Mix 5", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3" }
];
let trackIndex = 0;       // which song we are on
let audio = $("audio");   // the invisible <audio> element
// Turn 75 seconds into "1:15"
function formatTime(seconds) {
  if (!seconds) return "0:00";
  let m = Math.floor(seconds / 60);
  let s = Math.floor(seconds % 60);
  return m + ":" + String(s).padStart(2, "0");
}
function loadTrack(index, autoplay) {
  // Wrap around: after last song -> first, before first -> last
  trackIndex = (index + TRACKS.length) % TRACKS.length;
  audio.src = TRACKS[trackIndex].src;
  $("track-name").textContent = TRACKS[trackIndex].name;
  if (autoplay) audio.play();
}
function togglePlay() {
  clickSound();
  if (audio.paused) audio.play();
  else audio.pause();
}
$("play-btn").onclick = togglePlay;
$("vinyl").onclick = togglePlay; // clicking the record works too
$("next-btn").onclick = function() { clickSound(); loadTrack(trackIndex + 1, true); };
$("prev-btn").onclick = function() { clickSound(); loadTrack(trackIndex - 1, true); };
// When music actually starts/stops, update button + spinning record
audio.onplay = function() {
  $("play-btn").innerHTML = "&#10074;&#10074;"; // pause icon
  $("vinyl").classList.add("spinning");
};
audio.onpause = function() {
  $("play-btn").innerHTML = "&#9654;"; // play icon
  $("vinyl").classList.remove("spinning");
};
audio.onended = function() { loadTrack(trackIndex + 1, true); }; // auto-next
// Slider follows the song...
audio.ontimeupdate = function() {
  $("seek").max = audio.duration || 100;
  $("seek").value = audio.currentTime;
  $("now-time").textContent = formatTime(audio.currentTime);
  $("total-time").textContent = formatTime(audio.duration);
};
// ...and dragging the slider jumps in the song
$("seek").oninput = function() {
  audio.currentTime = $("seek").value;
};
loadTrack(0, false); // load first song, don't autoplay
