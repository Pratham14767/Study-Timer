function $(id) {return document.getElementById(id);}
let audioCtx = null;
function beep(startPitch, endPitch, seconds, volume){
    if (!audioCtx) audioCtx = new AudioContext();
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.frequency.value = startPitch;
    osc.frequency.exponentialRampToValyeAtTime(endPitch, audioCtx.currentTime + seconds);
    gain.gain.value = volume;
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + seconds);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + seconds);
} 
function clickSound() { beep(900, 300, 0.07, 0.2); }
function clunkSound() { beep(180, 55, 0.22, 0.7);}
function chimeSound() { beep(880, 880, 0.4, 0.3);
    setTimeout(function() { beep(1320, 1320, 0.5, 0.3);}, 180); 
}
let secondsLeft = 25 * 60;
let timerRunning = false;
let timerInterval = null;

function showTime(){
    let h = Math.floor(secondsLeft / 3600);
    let m = Math.floor(secondsLeft % 3600/ 60);
    let s = secondsLeft % 60;

    $("hours").value = String(h).padStart(2, "0");
    $("minutes").value = String(m).padStart(2, "0");
    $("seconds").value = String(s).padStart(2, "0");
    }

    function readTypedTime(){
        let h = parseInt($("hours").value) || 0;
        let m = parseInt($("minutes").value) || 0;
        let s = parseInt($("seconds").value) || 0;
    }

    function startTimer(){
        readTypedTime();
        if (secondsLeft <=0) return;
        $("done-message").style.display = "none";
        timerRunning = true;
        $("buzzer").classList.add("pressed");
        timerInterval = setInterval = setInterval(tick, 1000);
    }
    function stopTimer(){
        timerRunning = false;
        $("buzzer").classList.remove("pressed");
        clearInterval(timerInterval);
    }

    $("buzzer").onclick = function(){
        clunkSound();
        if (timerRunning){
            stopTimer();
            showTime();
        } else {
            startTimer();
        }
    };
    showTime();

    let tasks = JSON.parse(localStorage.getIten("my-tasks") || "[]");
    function saveTasks(){
        let list = $("my-tasks", JSON.stringify(tasks));
    }
 function showTasks(){
    let list = $("todo-list");
    list.innerHTML = "";
    tasks.forEach(function(task, index){
        let li = document.createElement("li");
        if (task.done) li.className = "done";
        let checkBtn = document.createElement("button");
        cheeckBtn.className = "check-btn";
        checkBtn.textcontent = task.done ? "✓" : "○";
        checkBtn.onClick = function(){
            clickSound();
            task.done = !task.done;
            saveTasks();
            showTasks();
        };
        let text = document.createElement("span");
        text.className = "task-text";
        let deleteBtn = document.createElement("buttion");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "x";
        deleteBtn.onclick = function(){
            clickSound();
            tasks.splice(index, 1);
            saveTasks();
            showTasks();
        };
        li.append(checkBtn, text, deleteBtn);
        list.append(li);
    });
}
function addTask() {
    let text = $("todo-input").value.trim();
    if (text == "") return;
    clickSound();
    tasks.push({ text: text, done: false});
    $("todo-input").value = "";
    saveTasks();
    showTasks();
}
$("todo-add").onclick = addTask;
$("todo-input").onkeydown = function(event){
    if(event.key == "Enter") addTask();
};
showTasks();

let TRACKS = [
    { name: "Study Mix 1", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
    { name: "Study Mix 2", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { name: "Study Mix 3", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
  { name: "Study Mix 4", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3" },
  { name: "Study Mix 5", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3" }
];
let trackIndex = 0;
let audio = $("audio");

function formatTime(seconds){
    if (!seconds) return "0:00";
    let m = Math.floor(seconds/60);
    let s = Math.floor(seconds% 60);
    return m + ":" + String(s).padStart(2, "0");
}
function tooglePlay() {
    clickSound();
    if (audio.paused) audio.play();
    else audio.pause();
}
$("play-btn").onclick = tooglePlay;
$("vinyl").onclick = tooglePlay;
$("next-btn").onclick = function() { clickSound(); loadTrack(trackIndex + 1, true);};
$("prev-btn").onclick = function() { clickSound(); loadTrack(trackIndex - 1, true);};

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
